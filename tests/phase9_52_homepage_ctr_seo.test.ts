import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  HOMEPAGE_CANONICAL_URL,
  HOMEPAGE_FAQ_HEADING,
  HOMEPAGE_FAQS,
  HOMEPAGE_QUICK_ANSWER_TEXT,
  HOMEPAGE_SEO_DESCRIPTION,
  HOMEPAGE_SEO_TITLE,
  HOMEPAGE_TRENDING_HEADING,
  HOMEPAGE_TRENDING_LINKS,
} from '../src/data/homepageSeoConfig.ts';
import {
  US_COUNTRY_FAQ_HEADING,
  US_COUNTRY_FAQS,
  US_COUNTRY_HUB_CANONICAL_URL,
  US_COUNTRY_HUB_PATH,
  US_COUNTRY_QUICK_ANSWER_TEXT,
  US_COUNTRY_SEO_DESCRIPTION,
  US_COUNTRY_SEO_TITLE,
} from '../src/data/usCountrySeoConfig.ts';
import { resolveStaticRouteSeoMetadata } from '../src/utils/seoMetadataManager.ts';
import { injectSsrPayloadIntoHtml, renderRouteSsrPayload } from '../src/utils/ssrRouteRenderer.ts';

const ROOT_DIR = process.cwd();

function escapeHtmlAttr(str: string): string {
  return str.replace(/&/g, '&amp;');
}

function escapeHtmlText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

test('Phase 9.52 (1): Homepage title, meta description, and self-referencing canonical match exact high-CTR spec', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  const ssr = renderRouteSsrPayload('/');
  const staticEntry = resolveStaticRouteSeoMetadata('/');

  assert.equal(ssr.statusCode, 200);
  assert.equal(ssr.canonicalUrl, HOMEPAGE_CANONICAL_URL);
  assert.equal(ssr.title, HOMEPAGE_SEO_TITLE);
  assert.equal(ssr.description, HOMEPAGE_SEO_DESCRIPTION);
  assert.equal(staticEntry?.title, HOMEPAGE_SEO_TITLE);
  assert.equal(staticEntry?.description, HOMEPAGE_SEO_DESCRIPTION);

  assert.ok(indexHtml.includes(`<title>${escapeHtmlAttr(HOMEPAGE_SEO_TITLE)}</title>`));
  assert.ok(indexHtml.includes(`name="description" content="${escapeHtmlAttr(HOMEPAGE_SEO_DESCRIPTION)}"`));
  assert.ok(indexHtml.includes(`<link rel="canonical" href="${HOMEPAGE_CANONICAL_URL}" />`));

  const injected = injectSsrPayloadIntoHtml(indexHtml, ssr);
  assert.ok(injected.includes(`<title>${escapeHtmlAttr(HOMEPAGE_SEO_TITLE)}</title>`));
  assert.ok(injected.includes(`name="description" content="${escapeHtmlAttr(HOMEPAGE_SEO_DESCRIPTION)}"`));
  assert.ok(injected.includes(`<link rel="canonical" href="${HOMEPAGE_CANONICAL_URL}" />`));
});

test('Phase 9.52 (2): Quick Answer box sits immediately below H1 with 40–60 words in SSR and client source', () => {
  const words = countWords(HOMEPAGE_QUICK_ANSWER_TEXT);
  assert.ok(words >= 40 && words <= 60, `Expected 40–60 words in Quick Answer box, got ${words}`);

  const ssr = renderRouteSsrPayload('/');
  const h1CloseIdx = ssr.ssrBodyHtml.indexOf('</h1>');
  const qaIdx = ssr.ssrBodyHtml.indexOf('data-homepage-quick-answer="true"');
  assert.ok(h1CloseIdx > -1 && qaIdx > h1CloseIdx, 'Quick Answer must follow <h1> in SSR HTML');
  assert.ok(
    ssr.ssrBodyHtml.includes(HOMEPAGE_QUICK_ANSWER_TEXT),
    'SSR HTML must render exact Quick Answer text'
  );
  assert.ok(qaIdx - h1CloseIdx < 120, 'Quick Answer must appear immediately beneath <h1> in SSR HTML');

  const appSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.tsx'), 'utf8');
  assert.ok(appSrc.includes('data-homepage-quick-answer="true"'));
  assert.ok(appSrc.includes('{HOMEPAGE_QUICK_ANSWER_TEXT}'));
});

test('Phase 9.52 (3): Homepage emits H2 + 3 visible FAQs, matching FAQPage JSON-LD, and preserves single Organization + WebSite SearchAction', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  const ssr = renderRouteSsrPayload('/');
  const fullHtml = injectSsrPayloadIntoHtml(indexHtml, ssr);

  assert.ok(ssr.ssrBodyHtml.includes(HOMEPAGE_FAQ_HEADING), 'Missing exact FAQ H2 heading in SSR');
  assert.equal(HOMEPAGE_FAQS.length, 3);
  for (const faq of HOMEPAGE_FAQS) {
    assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(faq.question)), `Missing FAQ question in SSR: ${faq.question}`);
    assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(faq.answer)), `Missing FAQ answer in SSR: ${faq.question}`);
  }

  const ldBlocks = Array.from(
    fullHtml.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)
  ).map((m) => JSON.parse(m[1]));
  const allNodes = ldBlocks.flatMap((block: any) =>
    Array.isArray(block) ? block : Array.isArray(block['@graph']) ? block['@graph'] : [block]
  );

  const orgNodes = allNodes.filter((n: any) => n && n['@type'] === 'Organization');
  const webSiteNodes = allNodes.filter((n: any) => n && n['@type'] === 'WebSite');
  const faqNodes = allNodes.filter((n: any) => n && n['@type'] === 'FAQPage');

  assert.equal(orgNodes.length, 1, 'Must keep strictly 1 Organization node on /');
  assert.equal(webSiteNodes.length, 1, 'Must keep strictly 1 WebSite node on /');
  assert.equal(webSiteNodes[0]?.potentialAction?.['@type'], 'SearchAction', 'WebSite must keep SearchAction');
  assert.equal(faqNodes.length, 1, 'Must emit strictly 1 FAQPage node on /');
  assert.equal(faqNodes[0].mainEntity.length, 3, 'FAQPage schema must contain all 3 FAQs');
  for (let i = 0; i < HOMEPAGE_FAQS.length; i++) {
    assert.equal(faqNodes[0].mainEntity[i].name, HOMEPAGE_FAQS[i].question);
    assert.equal(faqNodes[0].mainEntity[i].acceptedAnswer.text, HOMEPAGE_FAQS[i].answer);
  }

  const appSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.tsx'), 'utf8');
  assert.ok(appSrc.includes('data-homepage-faq="true"'));
  assert.ok(appSrc.includes('{HOMEPAGE_FAQ_HEADING}'));
  assert.ok(appSrc.includes("cleanNoQueryPath === '/'"));
});

test('Phase 9.52 (4): Trending Visa Guides & Tools (2026) links all 14 canonical HTTP 200 routes in SSR and React', () => {
  const ssr = renderRouteSsrPayload('/');
  assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(HOMEPAGE_TRENDING_HEADING)));
  assert.equal(HOMEPAGE_TRENDING_LINKS.length, 14);

  const expectedHrefs = [
    '/immigration',
    '/country/united-states',
    '/routes',
    '/schengen-90-180-ees-etias-guide',
    '/student-visa-university',
    '/work-permit-guide',
    '/golden-visa',
    '/tools/cost-calculator',
    '/visa-rejection-appeal',
    '/pet-travel',
    '/2027-pr-work-permit-intakes',
    '/tools/schengen-calculator',
    '/customs-duty-guide',
    '/international-driving-permit',
  ];

  for (const href of expectedHrefs) {
    assert.ok(
      ssr.ssrBodyHtml.includes(`href="${href}"`),
      `Homepage SSR missing Trending 2026 link ${href}`
    );
    const target = renderRouteSsrPayload(href);
    assert.equal(target.statusCode, 200, `Trending link ${href} must resolve HTTP 200`);
    assert.ok(!target.robots.includes('noindex'), `Trending link ${href} must be indexable`);
  }

  const appSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.tsx'), 'utf8');
  assert.ok(appSrc.includes('data-homepage-trending="true"'));
  assert.ok(appSrc.includes('{HOMEPAGE_TRENDING_HEADING}'));
});

test('Phase 9.52 (5): /country/united-states high-CTR SEO title, Quick Answer (40-60w), H2 + 3 FAQs, matching FAQPage JSON-LD, and self-referencing canonical', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  const ssr = renderRouteSsrPayload(US_COUNTRY_HUB_PATH);
  const fullHtml = injectSsrPayloadIntoHtml(indexHtml, ssr);

  assert.equal(ssr.statusCode, 200);
  assert.equal(ssr.canonicalUrl, US_COUNTRY_HUB_CANONICAL_URL);
  assert.equal(ssr.title, US_COUNTRY_SEO_TITLE);
  assert.equal(ssr.description, US_COUNTRY_SEO_DESCRIPTION);

  assert.ok(fullHtml.includes(`<title>${escapeHtmlAttr(US_COUNTRY_SEO_TITLE)}</title>`));
  assert.ok(fullHtml.includes(`name="description" content="${escapeHtmlAttr(US_COUNTRY_SEO_DESCRIPTION)}"`));
  assert.ok(fullHtml.includes(`<link rel="canonical" href="${US_COUNTRY_HUB_CANONICAL_URL}" />`));

  const qaWords = countWords(US_COUNTRY_QUICK_ANSWER_TEXT);
  assert.ok(qaWords >= 40 && qaWords <= 60, `Expected 40–60 words in US Quick Answer box, got ${qaWords}`);

  const h1CloseIdx = ssr.ssrBodyHtml.indexOf('</h1>');
  const qaIdx = ssr.ssrBodyHtml.indexOf('data-country-quick-answer="true"');
  assert.ok(h1CloseIdx > -1 && qaIdx > h1CloseIdx, 'Quick Answer must follow <h1> in /country/united-states SSR HTML');
  assert.ok(qaIdx - h1CloseIdx < 200, 'Quick Answer must appear immediately beneath <h1> in SSR HTML');
  assert.ok(
    ssr.ssrBodyHtml.includes(escapeHtmlText(US_COUNTRY_QUICK_ANSWER_TEXT)),
    'SSR HTML must render exact US Quick Answer text'
  );

  assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(US_COUNTRY_FAQ_HEADING)), 'Missing exact US FAQ H2 heading in SSR');
  assert.equal(US_COUNTRY_FAQS.length, 3);
  for (const faq of US_COUNTRY_FAQS) {
    assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(faq.question)), `Missing US FAQ question in SSR: ${faq.question}`);
    assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(faq.answer)), `Missing US FAQ answer in SSR: ${faq.question}`);
  }

  const ldBlocks = Array.from(
    fullHtml.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)
  ).map((m) => JSON.parse(m[1]));
  const allNodes = ldBlocks.flatMap((block: any) =>
    Array.isArray(block) ? block : Array.isArray(block['@graph']) ? block['@graph'] : [block]
  );

  const faqNodes = allNodes.filter((n: any) => n && n['@type'] === 'FAQPage');
  const breadcrumbNodes = allNodes.filter((n: any) => n && n['@type'] === 'BreadcrumbList');
  const collectionNodes = allNodes.filter((n: any) => n && n['@type'] === 'CollectionPage');

  assert.equal(faqNodes.length, 1, 'Must emit strictly 1 FAQPage node on /country/united-states');
  assert.equal(faqNodes[0].mainEntity.length, 3, 'US FAQPage schema must contain all 3 FAQs');
  for (let i = 0; i < US_COUNTRY_FAQS.length; i++) {
    assert.equal(faqNodes[0].mainEntity[i].name, US_COUNTRY_FAQS[i].question);
    assert.equal(faqNodes[0].mainEntity[i].acceptedAnswer.text, US_COUNTRY_FAQS[i].answer);
  }
  assert.ok(breadcrumbNodes.length >= 1, 'BreadcrumbList must remain intact on /country/united-states');
  assert.ok(collectionNodes.length >= 1, 'CollectionPage must remain intact on /country/united-states');

  const appSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.tsx'), 'utf8');
  assert.ok(appSrc.includes('US_COUNTRY_SEO_TITLE'));
  assert.ok(appSrc.includes('US_COUNTRY_SEO_DESCRIPTION'));
  assert.ok(appSrc.includes('US_COUNTRY_FAQS'));

  const detailSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'pages', 'CountryImmigrationDetailPage.tsx'), 'utf8');
  assert.ok(detailSrc.includes('data-country-quick-answer="true"'));
  assert.ok(detailSrc.includes('US_COUNTRY_QUICK_ANSWER_TEXT'));
  assert.ok(detailSrc.includes('US_COUNTRY_FAQ_HEADING'));
  assert.ok(detailSrc.includes('US_COUNTRY_FAQS'));
});
