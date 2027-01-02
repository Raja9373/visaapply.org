import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DRIVING_PERMIT_RULES,
  filterDrivingPermitRules,
  IDP_CANONICAL_URL,
  IDP_DESCRIPTION,
  IDP_FAQS,
  IDP_QUICK_ANSWER,
  IDP_ROUTE_PATH,
  IDP_TITLE,
} from '../src/data/drivingPermitRules.ts';
import {
  HOMEPAGE_SEO_DESCRIPTION,
  HOMEPAGE_SEO_TITLE,
  HOMEPAGE_TRENDING_LINKS,
} from '../src/data/homepageSeoConfig.ts';
import {
  injectSsrPayloadIntoHtml,
  renderRouteSsrPayload,
} from '../src/utils/ssrRouteRenderer.ts';

const ROOT_DIR = process.cwd();

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

test('Phase 9.60 (1): IDP dataset covers 30 destinations with valid HTTPS official URLs, working filters, and active /immigration/:iso2 hubs', () => {
  assert.equal(DRIVING_PERMIT_RULES.length, 30);
  const seenIso = new Set<string>();

  for (const r of DRIVING_PERMIT_RULES) {
    assert.match(r.iso2, /^[a-z]{2}$/);
    assert.equal(seenIso.has(r.iso2), false, `Duplicate ISO2 ${r.iso2}`);
    seenIso.add(r.iso2);
    assert.ok(r.countryName.trim().length > 0);
    assert.ok(r.drivingSide === 'Left-Hand Traffic' || r.drivingSide === 'Right-Hand Traffic');
    assert.ok(r.touristValiditySummary.trim().length > 0);
    assert.ok(r.keyRoadNotes.trim().length > 0);
    assert.ok(r.officialAuthorityName.trim().length > 0);
    assert.ok(
      r.officialAuthorityUrl.startsWith('https://'),
      `Non-HTTPS authority URL for ${r.countryName}: ${r.officialAuthorityUrl}`
    );

    const hubRes = renderRouteSsrPayload(`/immigration/${r.iso2}`);
    assert.equal(hubRes.statusCode, 200, `Expected HTTP 200 for /immigration/${r.iso2}`);
  }

  assert.equal(filterDrivingPermitRules(DRIVING_PERMIT_RULES, '', 'all').length, 30);
  assert.ok(filterDrivingPermitRules(DRIVING_PERMIT_RULES, '', 'left-hand').length >= 10);
  assert.ok(filterDrivingPermitRules(DRIVING_PERMIT_RULES, '', 'right-hand').length >= 10);
  assert.ok(filterDrivingPermitRules(DRIVING_PERMIT_RULES, '', 'strict-idp').length >= 10);
  assert.ok(filterDrivingPermitRules(DRIVING_PERMIT_RULES, 'jp', 'all').some((r) => r.iso2 === 'jp'));
  assert.equal(filterDrivingPermitRules(DRIVING_PERMIT_RULES, 'nz', 'all').length, 1);
  assert.equal(filterDrivingPermitRules(DRIVING_PERMIT_RULES, 'japan', 'left-hand').length, 1);
  assert.equal(filterDrivingPermitRules(DRIVING_PERMIT_RULES, 'zzznonexistent', 'all').length, 0);
});

test('Phase 9.60 (2): /international-driving-permit SEO metadata, self-canonical, Quick Answer (40-60w), BreadcrumbList, and 1:1 FAQPage JSON-LD', () => {
  const ssr = renderRouteSsrPayload(IDP_ROUTE_PATH);
  assert.equal(ssr.statusCode, 200);
  assert.equal(ssr.title, IDP_TITLE);
  assert.equal(ssr.description, IDP_DESCRIPTION);
  assert.equal(ssr.canonicalUrl, IDP_CANONICAL_URL);
  assert.ok(ssr.robots.startsWith('index, follow'));

  const qaWords = countWords(IDP_QUICK_ANSWER);
  assert.ok(qaWords >= 40 && qaWords <= 60, `Expected Quick Answer 40-60 words, got ${qaWords}`);
  assert.ok(ssr.ssrBodyHtml.includes('data-idp-quick-answer="true"'));
  assert.ok(ssr.ssrBodyHtml.includes('data-standalone-tool="international-driving-permit"'));

  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  const fullHtml = injectSsrPayloadIntoHtml(indexHtml, ssr);
  assert.ok(fullHtml.includes(`<link rel="canonical" href="${IDP_CANONICAL_URL}"`));

  const ldBlocks = Array.from(
    fullHtml.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)
  ).map((m) => JSON.parse(m[1]));
  const graph = ldBlocks.flatMap((b: any) =>
    Array.isArray(b) ? b : Array.isArray(b['@graph']) ? b['@graph'] : [b]
  );

  const breadcrumb = graph.find((n: any) => n && n['@type'] === 'BreadcrumbList');
  assert.ok(breadcrumb, 'Expected BreadcrumbList JSON-LD');

  const faqNode = graph.find((n: any) => n && n['@type'] === 'FAQPage');
  assert.ok(faqNode, 'Expected FAQPage JSON-LD');
  assert.equal(faqNode.mainEntity.length, 3);
  for (let i = 0; i < IDP_FAQS.length; i++) {
    assert.equal(faqNode.mainEntity[i].name, IDP_FAQS[i].question);
    assert.equal(faqNode.mainEntity[i].acceptedAnswer.text, IDP_FAQS[i].answer);
    assert.ok(ssr.ssrBodyHtml.includes(IDP_FAQS[i].question));
  }

  // Ensure external links inside SSR IDP table use rel="noopener noreferrer"
  const externalMatches = ssr.ssrBodyHtml.match(/<a[^>]+href="https:\/\/[^"]+"[^>]*>/g) || [];
  assert.ok(externalMatches.length >= 30);
  for (const tag of externalMatches) {
    assert.ok(tag.includes('rel="noopener noreferrer"'), `Missing rel=noopener noreferrer on ${tag}`);
  }
});

test('Phase 9.60 (3): Cross-linking (Tools/Guides/mobile/footer/Trending), untouched homepage metadata, and XML/HTML sitemaps synced to 2,039 (core=53)', () => {
  const homeSsr = renderRouteSsrPayload('/');
  assert.equal(homeSsr.title, HOMEPAGE_SEO_TITLE);
  assert.equal(homeSsr.description, HOMEPAGE_SEO_DESCRIPTION);
  assert.ok(homeSsr.ssrBodyHtml.includes('href="/international-driving-permit"'));
  assert.ok(HOMEPAGE_TRENDING_LINKS.some((l) => l.href === '/international-driving-permit'));

  const appSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.tsx'), 'utf8');
  assert.ok(appSrc.includes('href="/international-driving-permit"'));
  assert.ok(appSrc.includes('<InternationalDrivingPermitPage onNavigate={navigate} />'));

  const sitemapXml = fs.readFileSync(path.join(ROOT_DIR, 'public', 'sitemap.xml'), 'utf8');
  const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 2039);
  assert.equal(new Set(locs).size, 2039);
  assert.ok(locs.includes(IDP_CANONICAL_URL));

  const coreXml = fs.readFileSync(
    path.join(ROOT_DIR, 'public', 'sitemaps-static', 'sitemap-static-core.xml'),
    'utf8'
  );
  const coreLocs = [...coreXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(coreLocs.length, 53);
  assert.ok(coreLocs.includes(IDP_CANONICAL_URL));

  const sitemapPageSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'pages', 'SitemapPage.tsx'), 'utf8');
  assert.ok(sitemapPageSrc.includes("url: '/international-driving-permit'"));
});
