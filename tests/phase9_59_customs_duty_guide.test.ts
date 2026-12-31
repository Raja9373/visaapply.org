import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CUSTOMS_DUTY_CANONICAL_URL,
  CUSTOMS_DUTY_DESCRIPTION,
  CUSTOMS_DUTY_FAQS,
  CUSTOMS_DUTY_QUICK_ANSWER,
  CUSTOMS_DUTY_ROUTE_PATH,
  CUSTOMS_DUTY_RULES,
  CUSTOMS_DUTY_TITLE,
  filterCustomsDutyRules,
} from '../src/data/customsDutyRules.ts';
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

test('Phase 9.59 (1): Customs duty dataset covers 30 destinations with valid HTTPS official URLs, working filters, and active /immigration/:iso2 hubs', () => {
  assert.equal(CUSTOMS_DUTY_RULES.length, 30);
  const seenIso = new Set<string>();

  for (const r of CUSTOMS_DUTY_RULES) {
    assert.match(r.iso2, /^[a-z]{2}$/);
    assert.equal(seenIso.has(r.iso2), false, `Duplicate ISO2 ${r.iso2}`);
    seenIso.add(r.iso2);
    assert.ok(r.countryName.trim().length > 0);
    assert.ok(r.alcoholAllowance.trim().length > 0);
    assert.ok(r.tobaccoAllowance.trim().length > 0);
    assert.ok(r.cashDeclarationThreshold.trim().length > 0);
    assert.ok(r.generalDutyFreeLimit.trim().length > 0);
    assert.ok(r.restrictedNotes.trim().length > 0);
    assert.ok(r.officialCustomsAuthority.trim().length > 0);
    assert.ok(
      r.officialCustomsUrl.startsWith('https://'),
      `Non-HTTPS customs URL for ${r.countryName}: ${r.officialCustomsUrl}`
    );

    const hubRes = renderRouteSsrPayload(`/immigration/${r.iso2}`);
    assert.equal(hubRes.statusCode, 200, `Expected HTTP 200 for /immigration/${r.iso2}`);
  }

  assert.equal(filterCustomsDutyRules(CUSTOMS_DUTY_RULES, '', 'all').length, 30);
  assert.ok(filterCustomsDutyRules(CUSTOMS_DUTY_RULES, '', 'strict-biosecurity').length >= 10);
  assert.ok(filterCustomsDutyRules(CUSTOMS_DUTY_RULES, '', 'strict-vape-tobacco').length >= 8);
  assert.ok(filterCustomsDutyRules(CUSTOMS_DUTY_RULES, '', 'shopping-hub').length >= 10);
  assert.equal(filterCustomsDutyRules(CUSTOMS_DUTY_RULES, 'jp', 'all').length, 1);
  assert.equal(filterCustomsDutyRules(CUSTOMS_DUTY_RULES, 'singapore', 'strict-vape-tobacco').length, 1);
  assert.equal(filterCustomsDutyRules(CUSTOMS_DUTY_RULES, 'zzznonexistent', 'all').length, 0);
});

test('Phase 9.59 (2): /customs-duty-guide SEO metadata, self-canonical, Quick Answer (40-60w), BreadcrumbList, and 1:1 FAQPage JSON-LD', () => {
  const ssr = renderRouteSsrPayload(CUSTOMS_DUTY_ROUTE_PATH);
  assert.equal(ssr.statusCode, 200);
  assert.equal(ssr.title, CUSTOMS_DUTY_TITLE);
  assert.equal(ssr.description, CUSTOMS_DUTY_DESCRIPTION);
  assert.equal(ssr.canonicalUrl, CUSTOMS_DUTY_CANONICAL_URL);
  assert.ok(ssr.robots.startsWith('index, follow'));

  const qaWords = countWords(CUSTOMS_DUTY_QUICK_ANSWER);
  assert.ok(qaWords >= 40 && qaWords <= 60, `Expected Quick Answer 40-60 words, got ${qaWords}`);
  assert.ok(ssr.ssrBodyHtml.includes('data-customs-duty-quick-answer="true"'));
  assert.ok(ssr.ssrBodyHtml.includes('data-standalone-tool="customs-duty-guide"'));

  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  const fullHtml = injectSsrPayloadIntoHtml(indexHtml, ssr);
  assert.ok(fullHtml.includes(`<link rel="canonical" href="${CUSTOMS_DUTY_CANONICAL_URL}"`));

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
  for (let i = 0; i < CUSTOMS_DUTY_FAQS.length; i++) {
    assert.equal(faqNode.mainEntity[i].name, CUSTOMS_DUTY_FAQS[i].question);
    assert.equal(faqNode.mainEntity[i].acceptedAnswer.text, CUSTOMS_DUTY_FAQS[i].answer);
    assert.ok(ssr.ssrBodyHtml.includes(CUSTOMS_DUTY_FAQS[i].question));
  }

  // Ensure external links inside SSR customs table use rel="noopener noreferrer"
  const externalMatches = ssr.ssrBodyHtml.match(/<a[^>]+href="https:\/\/[^"]+"[^>]*>/g) || [];
  assert.ok(externalMatches.length >= 30);
  for (const tag of externalMatches) {
    assert.ok(tag.includes('rel="noopener noreferrer"'), `Missing rel=noopener noreferrer on ${tag}`);
  }
});

test('Phase 9.59 (3): Cross-linking (Tools/Guides/footer/Trending), untouched homepage metadata, and XML/HTML sitemaps synced to 2,038 (core=52)', () => {
  const homeSsr = renderRouteSsrPayload('/');
  assert.equal(homeSsr.title, HOMEPAGE_SEO_TITLE);
  assert.equal(homeSsr.description, HOMEPAGE_SEO_DESCRIPTION);
  assert.ok(homeSsr.ssrBodyHtml.includes('href="/customs-duty-guide"'));
  assert.ok(HOMEPAGE_TRENDING_LINKS.some((l) => l.href === '/customs-duty-guide'));

  const appSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.tsx'), 'utf8');
  assert.ok(appSrc.includes('href="/customs-duty-guide"'));
  assert.ok(appSrc.includes('<CustomsDutyGuidePage onNavigate={navigate} />'));

  const sitemapXml = fs.readFileSync(path.join(ROOT_DIR, 'public', 'sitemap.xml'), 'utf8');
  const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 2038);
  assert.equal(new Set(locs).size, 2038);
  assert.ok(locs.includes(CUSTOMS_DUTY_CANONICAL_URL));

  const coreXml = fs.readFileSync(
    path.join(ROOT_DIR, 'public', 'sitemaps-static', 'sitemap-static-core.xml'),
    'utf8'
  );
  const coreLocs = [...coreXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(coreLocs.length, 52);
  assert.ok(coreLocs.includes(CUSTOMS_DUTY_CANONICAL_URL));

  const sitemapPageSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'pages', 'SitemapPage.tsx'), 'utf8');
  assert.ok(sitemapPageSrc.includes("url: '/customs-duty-guide'"));
});
