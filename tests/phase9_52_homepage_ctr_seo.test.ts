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

test('Phase 9.52 (4): Trending Visa Guides & Tools (2026) links all 8 canonical HTTP 200 routes in SSR and React', () => {
  const ssr = renderRouteSsrPayload('/');
  assert.ok(ssr.ssrBodyHtml.includes(escapeHtmlText(HOMEPAGE_TRENDING_HEADING)));
  assert.equal(HOMEPAGE_TRENDING_LINKS.length, 8);

  const expectedHrefs = [
    '/immigration',
    '/routes',
    '/schengen-90-180-ees-etias-guide',
    '/student-visa-university',
    '/work-permit-guide',
    '/golden-visa',
    '/tools/cost-calculator',
    '/visa-rejection-appeal',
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
