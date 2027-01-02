import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { CANONICAL_ACTIVE_COUNTRY_SET } from '../src/data/canonicalSsrCatalog.js';
import {
  HOMEPAGE_SEO_DESCRIPTION,
  HOMEPAGE_SEO_TITLE,
  HOMEPAGE_TRENDING_LINKS,
} from '../src/data/homepageSeoConfig.js';
import {
  filterIntakes2027,
  INTAKES_2027_CANONICAL_URL,
  INTAKES_2027_DESCRIPTION,
  INTAKES_2027_FAQS,
  INTAKES_2027_H1,
  INTAKES_2027_PATHWAYS,
  INTAKES_2027_QUICK_ANSWER,
  INTAKES_2027_ROUTE_PATH,
  INTAKES_2027_TITLE,
} from '../src/data/intakes2027.js';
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

test('Phase 9.55 (1): /2027-pr-work-permit-intakes SEO metadata, canonical, Quick Answer (40-60w), and SSR HTTP 200', () => {
  const indexHtml = fs.readFileSync('index.html', 'utf8');
  const meta = resolveStaticRouteSeoMetadata(INTAKES_2027_ROUTE_PATH);

  assert.equal(meta.title, '2027 PR & Work Permit Intakes — Open & Upcoming Pathways | VisaApply');
  assert.equal(
    meta.description,
    'Track open and upcoming January 2027 PR and work permit pathways across Canada, Australia, UK, Germany, and New Zealand with official government portal links.'
  );
  assert.ok(meta.description.length <= 170, `Description length ${meta.description.length} exceeds 170`);

  const wordCount = INTAKES_2027_QUICK_ANSWER.trim().split(/\s+/).filter(Boolean).length;
  assert.ok(wordCount >= 40 && wordCount <= 60, `Expected 40-60 words in Quick Answer, got ${wordCount}`);

  const ssr = renderRouteSsrPayload(INTAKES_2027_ROUTE_PATH);
  const fullHtml = injectSsrPayloadIntoHtml(indexHtml, ssr);
  assert.equal(ssr.statusCode, 200);
  assert.equal(ssr.canonicalUrl, INTAKES_2027_CANONICAL_URL);
  assert.equal(ssr.title, INTAKES_2027_TITLE);
  assert.equal(ssr.description, INTAKES_2027_DESCRIPTION);
  assert.match(ssr.robots, /index/i);
  assert.ok(fullHtml.includes(`<link rel="canonical" href="${INTAKES_2027_CANONICAL_URL}"`));
  assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(INTAKES_2027_H1)));
  assert.ok(ssr.ssrBodyHtml.includes('data-intakes-2027-quick-answer="true"'));
  assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(INTAKES_2027_QUICK_ANSWER)));

  // Quick Answer renders directly below </h1>
  const h1End = ssr.ssrBodyHtml.indexOf('</h1>');
  const qaStart = ssr.ssrBodyHtml.indexOf('data-intakes-2027-quick-answer="true"');
  assert.ok(h1End > -1 && qaStart > h1End && qaStart - h1End < 200, 'Quick Answer must render directly below <h1>');
});

test('Phase 9.55 (2): /2027-pr-work-permit-intakes emits BreadcrumbList and 1:1 FAQPage JSON-LD (no fake ratings)', () => {
  const indexHtml = fs.readFileSync('index.html', 'utf8');
  const ssr = renderRouteSsrPayload(INTAKES_2027_ROUTE_PATH);
  const fullHtml = injectSsrPayloadIntoHtml(indexHtml, ssr);

  const ldBlocks = Array.from(
    fullHtml.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)
  ).map((m) => JSON.parse(m[1]));
  const allNodes = ldBlocks.flatMap((block: any) =>
    Array.isArray(block) ? block : Array.isArray(block['@graph']) ? block['@graph'] : [block]
  );

  const breadcrumb = allNodes.find((node: any) => node && node['@type'] === 'BreadcrumbList');
  assert.ok(breadcrumb, 'Expected BreadcrumbList JSON-LD node');

  const faqNode = allNodes.find((node: any) => node && node['@type'] === 'FAQPage');
  assert.ok(faqNode, 'Expected FAQPage JSON-LD node');
  const mainEntity = faqNode.mainEntity as Array<{ name: string; acceptedAnswer: { text: string } }>;
  assert.equal(mainEntity.length, 3, 'Expected exactly 3 FAQs');
  assert.equal(INTAKES_2027_FAQS.length, 3);
  for (let i = 0; i < 3; i++) {
    assert.equal(mainEntity[i].name, INTAKES_2027_FAQS[i].question);
    assert.equal(mainEntity[i].acceptedAnswer.text, INTAKES_2027_FAQS[i].answer);
    assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(INTAKES_2027_FAQS[i].question)));
    assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(INTAKES_2027_FAQS[i].answer)));
  }

  // Ensure no fabricated aggregateRating/review anywhere in JSON-LD
  assert.ok(!JSON.stringify(allNodes).includes('aggregateRating'));
});

test('Phase 9.55 (3): Dataset integrity (17 pathways, 9 active destinations, HTTPS portals, working filters, rel=noopener noreferrer)', () => {
  assert.equal(INTAKES_2027_PATHWAYS.length, 17);
  const countries = new Set(INTAKES_2027_PATHWAYS.map((p) => p.iso2));
  assert.equal(countries.size, 9);
  for (const iso2 of ['ca', 'au', 'gb', 'de', 'nz', 'ie', 'nl', 'pt', 'jp']) {
    assert.ok(countries.has(iso2), `Missing destination ${iso2}`);
    assert.ok(CANONICAL_ACTIVE_COUNTRY_SET.has(iso2), `Destination ${iso2} is not active`);
  }

  const seenIds = new Set<string>();
  const ssr = renderRouteSsrPayload(INTAKES_2027_ROUTE_PATH);
  for (const p of INTAKES_2027_PATHWAYS) {
    assert.ok(!seenIds.has(p.id), `Duplicate pathway id: ${p.id}`);
    seenIds.add(p.id);
    assert.match(p.officialPortalUrl, /^https:\/\//, `Non-HTTPS portal URL for ${p.id}`);
    assert.equal(p.internalProgramPath, `/immigration/${p.iso2}`);
    assert.ok(ssr.ssrBodyHtml.includes(p.officialPortalUrl), `Missing SSR portal URL for ${p.id}`);
    assert.ok(ssr.ssrBodyHtml.includes(`href="${p.internalProgramPath}"`), `Missing SSR hub link for ${p.id}`);
  }

  // Filter logic checks
  assert.equal(filterIntakes2027(INTAKES_2027_PATHWAYS, 'Germany', 'all').length, 2);
  assert.equal(filterIntakes2027(INTAKES_2027_PATHWAYS, 'chancenkarte', 'all')[0].id, 'de-chancenkarte');
  const openNow = filterIntakes2027(INTAKES_2027_PATHWAYS, '', 'Open Now');
  assert.ok(openNow.length >= 6 && openNow.every((p) => p.status === 'Open Now'));
  const jan2027 = filterIntakes2027(INTAKES_2027_PATHWAYS, '', 'Opening Jan 2027');
  assert.ok(jan2027.length >= 2 && jan2027.every((p) => p.status === 'Opening Jan 2027'));
  const prOnly = filterIntakes2027(INTAKES_2027_PATHWAYS, '', 'PR');
  assert.ok(prOnly.length >= 5 && prOnly.every((p) => p.category === 'PR'));
  const wpOnly = filterIntakes2027(INTAKES_2027_PATHWAYS, '', 'Work Permit');
  assert.ok(wpOnly.length >= 5 && wpOnly.every((p) => p.category === 'Work Permit'));

  // All external target=_blank anchors in SSR must be HTTPS + rel="noopener noreferrer"
  const externalAnchors = [...ssr.ssrBodyHtml.matchAll(/<a\s+[^>]*target="_blank"[^>]*>/g)].map((m) => m[0]);
  assert.ok(externalAnchors.length >= 17, `Expected at least 17 external anchors, got ${externalAnchors.length}`);
  for (const tag of externalAnchors) {
    assert.ok(tag.includes('href="https://'), `External link must use HTTPS: ${tag}`);
    assert.ok(tag.includes('rel="noopener noreferrer"'), `External link must include rel="noopener noreferrer": ${tag}`);
  }
});

test('Phase 9.55 (4): Homepage metadata untouched, Trending link wired, App/SSR nav wired, XML & HTML sitemaps synced to 2,039 (core=53)', () => {
  const homeSsr = renderRouteSsrPayload('/');
  assert.equal(homeSsr.title, HOMEPAGE_SEO_TITLE);
  assert.equal(homeSsr.description, HOMEPAGE_SEO_DESCRIPTION);
  assert.ok(homeSsr.ssrBodyHtml.includes(`href="${INTAKES_2027_ROUTE_PATH}"`));
  assert.ok(HOMEPAGE_TRENDING_LINKS.some((l) => l.href === INTAKES_2027_ROUTE_PATH));

  const appSrc = fs.readFileSync('src/App.tsx', 'utf8');
  assert.ok(appSrc.includes('Intakes2027Page'));
  assert.ok(appSrc.includes('href="/2027-pr-work-permit-intakes"'));

  const pageSrc = fs.readFileSync('src/pages/Intakes2027Page.tsx', 'utf8');
  assert.ok(pageSrc.includes('data-intakes-2027-quick-answer="true"'));
  assert.ok(pageSrc.includes('rel="noopener noreferrer"'));

  const rootXml = fs.readFileSync('public/sitemap.xml', 'utf8');
  const coreXml = fs.readFileSync('public/sitemaps-static/sitemap-static-core.xml', 'utf8');
  const locs = [...rootXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 2039);
  assert.equal(new Set(locs).size, 2039);
  assert.ok(locs.includes(INTAKES_2027_CANONICAL_URL));
  assert.ok(coreXml.includes(INTAKES_2027_CANONICAL_URL));

  const sitemapPageSrc = fs.readFileSync('src/pages/SitemapPage.tsx', 'utf8');
  assert.ok(sitemapPageSrc.includes("url: '/2027-pr-work-permit-intakes'"));
});
