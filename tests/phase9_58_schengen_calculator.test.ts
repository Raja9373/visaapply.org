import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {
  HOMEPAGE_SEO_DESCRIPTION,
  HOMEPAGE_SEO_TITLE,
  HOMEPAGE_TRENDING_LINKS,
} from '../src/data/homepageSeoConfig.js';
import {
  calculateSchengen90_180,
  parseIsoToUtcDay,
  SAMPLE_SCHENGEN_TRIPS,
  SCHENGEN_AREA_COUNTRIES,
  SCHENGEN_BORDERS_CODE_URL,
  SCHENGEN_CALC_CANONICAL_URL,
  SCHENGEN_CALC_DESCRIPTION,
  SCHENGEN_CALC_FAQS,
  SCHENGEN_CALC_H1,
  SCHENGEN_CALC_QUICK_ANSWER,
  SCHENGEN_CALC_ROUTE_PATH,
  SCHENGEN_CALC_TITLE,
  SCHENGEN_OFFICIAL_CALCULATOR_URL,
  utcDayToIso,
} from '../src/data/schengenCalculator.js';
import { resolveStaticRouteSeoMetadata } from '../src/utils/seoMetadataManager.js';
import { injectSsrPayloadIntoHtml, renderRouteSsrPayload } from '../src/utils/ssrRouteRenderer.js';

function escapeHtmlText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

test('Phase 9.58 (1): UTC 90/180-day math handles inclusive entry/exit dates, DST boundaries, overlapping/adjacent trips, and exact 90-day boundary', () => {
  // 1. Inclusive single-day trip
  const oneDay = calculateSchengen90_180(
    [{ id: 't1', entryDate: '2026-03-29', exitDate: '2026-03-29' }], // EU DST spring-forward date
    '2026-03-29'
  );
  assert.equal(oneDay.daysUsed, 1);
  assert.equal(oneDay.daysRemaining, 89);
  assert.equal(oneDay.status, 'safe');

  // 2. DST transition spanning Europe spring forward (Mar 29, 2026) and fall back (Oct 25, 2026)
  const marStart = parseIsoToUtcDay('2026-03-28')!;
  const marEnd = parseIsoToUtcDay('2026-03-31')!;
  assert.equal(marEnd - marStart + 1, 4);
  assert.equal(utcDayToIso(marStart + 179), '2026-09-23');

  // 3. Exact 90-day continuous stay: Jan 1..Mar 31, 2026 (90 days inclusive)
  const exact90 = calculateSchengen90_180(
    [{ id: 's1', entryDate: '2026-01-01', exitDate: '2026-03-31' }],
    '2026-06-29' // day index 179 after Jan 1 -> Jan 1 still inside [Jan 1..Jun 29]
  );
  assert.equal(exact90.daysUsed, 90);
  assert.equal(exact90.daysRemaining, 0);
  assert.equal(exact90.canEnterOnReferenceDate, false);
  assert.equal(exact90.maxContinuousStayDays, 0);
  assert.equal(exact90.status, 'overstay');
  assert.equal(exact90.nextEarliestLegalEntryDate, '2026-06-30');

  // On 2026-06-30, Jan 1 drops out of the 180-day window -> entering on Jun 30 is legal!
  const nextDay = calculateSchengen90_180(
    [{ id: 's1', entryDate: '2026-01-01', exitDate: '2026-03-31' }],
    '2026-06-30'
  );
  assert.equal(nextDay.daysUsed, 89);
  assert.equal(nextDay.daysRemaining, 1);
  assert.equal(nextDay.canEnterOnReferenceDate, true);
  assert.equal(nextDay.maxContinuousStayDays, 90); // As each day passes, 1 old day drops out!

  // 4. Overlapping & adjacent trips deduplicated accurately
  const overlap = calculateSchengen90_180(
    [
      { id: 'o1', entryDate: '2026-05-01', exitDate: '2026-05-10' }, // 10 days
      { id: 'o2', entryDate: '2026-05-08', exitDate: '2026-05-15' }, // overlaps 8-10; adds 11-15 (5 days)
      { id: 'o3', entryDate: '2026-05-16', exitDate: '2026-05-20' }, // adjacent; adds 16-20 (5 days)
    ],
    '2026-05-20'
  );
  assert.equal(overlap.daysUsed, 20);
  assert.equal(overlap.daysRemaining, 70);
  assert.equal(overlap.status, 'safe');

  // 5. Overstay detection (92 days in window)
  const overstay = calculateSchengen90_180(
    [{ id: 'ov', entryDate: '2026-01-01', exitDate: '2026-04-02' }],
    '2026-04-02'
  );
  assert.equal(overstay.daysUsed, 92);
  assert.equal(overstay.overstayDays, 2);
  assert.equal(overstay.daysRemaining, 0);
  assert.equal(overstay.status, 'overstay');

  // 6. Sample itinerary near limit
  const sample = calculateSchengen90_180(SAMPLE_SCHENGEN_TRIPS, '2026-12-20');
  assert.equal(sample.daysUsed, 78); // 30 + 30 + 18
  assert.equal(sample.daysRemaining, 12);
  assert.equal(sample.status, 'near_limit');

  // 7. Invalid trip (exit before entry) ignored cleanly
  const invalid = calculateSchengen90_180(
    [{ id: 'bad', entryDate: '2026-05-10', exitDate: '2026-05-05' }],
    '2026-05-20'
  );
  assert.equal(invalid.daysUsed, 0);
  assert.equal(invalid.tripBreakdowns[0].isValid, false);
});

test('Phase 9.58 (2): /tools/schengen-calculator SEO metadata, canonical, Quick Answer (40-60w), WebApplication + BreadcrumbList + 1:1 FAQPage JSON-LD', () => {
  const indexHtml = fs.readFileSync('index.html', 'utf8');
  const meta = resolveStaticRouteSeoMetadata(SCHENGEN_CALC_ROUTE_PATH);

  assert.equal(meta.title, 'Schengen 90/180-Day Calculator 2026 — Rolling Stay Counter | VisaApply');
  assert.equal(
    meta.description,
    'Free Schengen 90/180-day rolling calculator. Enter past entry and exit dates to check days used, days remaining, overstay warnings, and your next legal entry date.'
  );
  assert.equal(SCHENGEN_AREA_COUNTRIES.length, 29);

  const wordCount = SCHENGEN_CALC_QUICK_ANSWER.trim().split(/\s+/).filter(Boolean).length;
  assert.ok(wordCount >= 40 && wordCount <= 60, `Expected 40-60 words in Quick Answer, got ${wordCount}`);

  const ssr = renderRouteSsrPayload(SCHENGEN_CALC_ROUTE_PATH);
  const fullHtml = injectSsrPayloadIntoHtml(indexHtml, ssr);
  assert.equal(ssr.statusCode, 200);
  assert.equal(ssr.canonicalUrl, SCHENGEN_CALC_CANONICAL_URL);
  assert.equal(ssr.title, SCHENGEN_CALC_TITLE);
  assert.equal(ssr.description, SCHENGEN_CALC_DESCRIPTION);
  assert.match(ssr.robots, /index/i);
  assert.ok(fullHtml.includes(`<link rel="canonical" href="${SCHENGEN_CALC_CANONICAL_URL}"`));
  assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(SCHENGEN_CALC_H1)));

  // Quick Answer directly beneath </h1>
  const h1End = ssr.ssrBodyHtml.indexOf('</h1>');
  const qaStart = ssr.ssrBodyHtml.indexOf('data-schengen-calc-quick-answer="true"');
  assert.ok(h1End > -1 && qaStart > h1End && qaStart - h1End < 200);

  // Official EU links with rel="noopener noreferrer"
  assert.ok(ssr.ssrBodyHtml.includes(`href="${SCHENGEN_OFFICIAL_CALCULATOR_URL}" target="_blank" rel="noopener noreferrer"`));
  assert.ok(ssr.ssrBodyHtml.includes(`href="${SCHENGEN_BORDERS_CODE_URL}" target="_blank" rel="noopener noreferrer"`));

  // Verify JSON-LD nodes
  const ldBlocks = Array.from(
    fullHtml.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)
  ).map((m) => JSON.parse(m[1]));
  const allNodes = ldBlocks.flatMap((b: any) => (Array.isArray(b) ? b : Array.isArray(b['@graph']) ? b['@graph'] : [b]));

  const webApp = allNodes.find((n: any) => n && n['@type'] === 'WebApplication');
  assert.ok(webApp, 'Expected WebApplication JSON-LD');
  assert.equal(webApp.offers?.price, '0');
  assert.equal(webApp.aggregateRating, undefined);
  assert.equal(webApp.review, undefined);

  const breadcrumb = allNodes.find((n: any) => n && n['@type'] === 'BreadcrumbList');
  assert.ok(breadcrumb, 'Expected BreadcrumbList JSON-LD');

  const faqNode = allNodes.find((n: any) => n && n['@type'] === 'FAQPage');
  assert.ok(faqNode, 'Expected FAQPage JSON-LD');
  assert.equal(faqNode.mainEntity.length, 3);
  for (let i = 0; i < 3; i++) {
    assert.equal(faqNode.mainEntity[i].name, SCHENGEN_CALC_FAQS[i].question);
    assert.equal(faqNode.mainEntity[i].acceptedAnswer.text, SCHENGEN_CALC_FAQS[i].answer);
    assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(SCHENGEN_CALC_FAQS[i].question)));
    assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(SCHENGEN_CALC_FAQS[i].answer)));
  }
});

test('Phase 9.58 (3): Cross-linking on /schengen-90-180-ees-etias-guide, homepage Trending, untouched homepage metadata, and XML/HTML sitemaps synced to 2,039 (core=53)', () => {
  const guideSsr = renderRouteSsrPayload('/schengen-90-180-ees-etias-guide');
  assert.ok(guideSsr.ssrBodyHtml.includes('href="/tools/schengen-calculator"'));

  const blogViewSrc = fs.readFileSync('src/components/BlogArticleView.tsx', 'utf8');
  assert.ok(blogViewSrc.includes("slug === 'schengen-90-180-ees-etias-guide'"));
  assert.ok(blogViewSrc.includes('href="/tools/schengen-calculator"'));

  const homeSsr = renderRouteSsrPayload('/');
  assert.equal(homeSsr.title, HOMEPAGE_SEO_TITLE);
  assert.equal(homeSsr.description, HOMEPAGE_SEO_DESCRIPTION);
  assert.ok(homeSsr.ssrBodyHtml.includes('href="/tools/schengen-calculator"'));
  assert.ok(HOMEPAGE_TRENDING_LINKS.some((l) => l.href === '/tools/schengen-calculator'));

  const rootXml = fs.readFileSync('public/sitemap.xml', 'utf8');
  const coreXml = fs.readFileSync('public/sitemaps-static/sitemap-static-core.xml', 'utf8');
  const locs = [...rootXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 2039);
  assert.equal(new Set(locs).size, 2039);
  assert.ok(locs.includes(SCHENGEN_CALC_CANONICAL_URL));
  assert.ok(coreXml.includes(SCHENGEN_CALC_CANONICAL_URL));

  const sitemapPageSrc = fs.readFileSync('src/pages/SitemapPage.tsx', 'utf8');
  assert.ok(sitemapPageSrc.includes("url: '/tools/schengen-calculator'"));
});
