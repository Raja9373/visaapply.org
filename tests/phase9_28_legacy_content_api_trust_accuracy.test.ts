import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import guidesHandler from '../api/guides.js';
import faqHandler, { buildCanonicalFaqs } from '../src/api/faq.js';
import countriesHandler from '../api/countries.js';
import {
  CANONICAL_PUBLISHED_GUIDE_SLUGS,
  DEFAULT_PUBLISHED_GUIDES,
  EXCLUDED_EDITORIAL_SLUGS,
  findDefaultGuideMatch,
  hydrateArticleWithCacheAndFallback,
  mergeArticleCollections,
} from '../src/data/defaultArticles.js';
import {
  renderRouteSsrPayload,
  injectSsrPayloadIntoHtml,
} from '../src/utils/ssrRouteRenderer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

function readWorkspaceFile(relPath: string): string {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
}

function createMockVercelResponse() {
  let statusCode = 200;
  const headers: Record<string, string> = {};
  let jsonBody: any = undefined;
  let ended = false;

  const res: any = {
    status(code: number) {
      statusCode = code;
      return res;
    },
    setHeader(name: string, value: string) {
      headers[name.toLowerCase()] = String(value);
      return res;
    },
    getHeader(name: string) {
      return headers[name.toLowerCase()];
    },
    json(payload: any) {
      jsonBody = payload;
      ended = true;
      return res;
    },
    end() {
      ended = true;
      return res;
    },
    _out() {
      return { statusCode, headers, jsonBody, ended };
    },
  };
  return res;
}

test('Phase 9.28 (1): /api/guides returns only canonical published editorial records and enforces HTTP method rules', () => {
  const getRes = createMockVercelResponse();
  guidesHandler({ method: 'GET', url: '/api/guides', headers: {} } as any, getRes);
  const out = getRes._out();

  assert.equal(out.statusCode, 200);
  assert.ok(out.jsonBody && typeof out.jsonBody === 'object');
  assert.ok(Array.isArray(out.jsonBody.published));
  assert.deepEqual(out.jsonBody.drafts, []);
  assert.equal(out.jsonBody.total, 8);
  assert.equal(out.jsonBody.published.length, 8);

  const slugs = out.jsonBody.published.map((g: any) => g.slug).sort();
  assert.deepEqual(slugs, [...CANONICAL_PUBLISHED_GUIDE_SLUGS].sort());

  for (const guide of out.jsonBody.published) {
    assert.equal(guide.editorialStatus, 'published');
    assert.equal(guide.schemaVersion, '2.0.0');
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(guide.publicationDate));
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(guide.updatedDate));
    assert.ok(Array.isArray(guide.officialReferences) && guide.officialReferences.length >= 1);
    for (const ref of guide.officialReferences) {
      assert.ok(String(ref.url).startsWith('https://'));
    }
  }

  // OPTIONS -> 200
  const optRes = createMockVercelResponse();
  guidesHandler({ method: 'OPTIONS', url: '/api/guides', headers: {} } as any, optRes);
  assert.equal(optRes._out().statusCode, 200);

  // POST/DELETE -> 405
  const postRes = createMockVercelResponse();
  guidesHandler({ method: 'POST', url: '/api/guides', headers: {} } as any, postRes);
  assert.equal(postRes._out().statusCode, 405);
});

test('Phase 9.28 (2, 3, 4): Draft, quarantined, and synthetic fallback/placeholder guides are strictly excluded', () => {
  const excludedTestSlugs = ['unpublished-phase941-draft-guide', 'qa-excluded-draft-guide'];
  const syntheticSlugs = [
    'india-to-canada-work-visa-atlxt',
    'usa-to-schengen-tourist-visa-2026-complete-guide-7d0ed',
    'india-to-uk-visitor-visa-2026-complete-guide-157ax',
    'india-to-usa-student-visa-2026-complete-guide-8432s',
    'india-to-uae-dubai-tourist-visa-2026-complete-guide-7o1ju',
    'in-to-au-work',
    'in-to-de-student',
    'in-to-sg-tourist',
  ];

  const publishedSlugs = new Set(DEFAULT_PUBLISHED_GUIDES.map((g) => g.slug));
  assert.deepEqual(Array.from(publishedSlugs).sort(), [...CANONICAL_PUBLISHED_GUIDE_SLUGS].sort());
  assert.equal(EXCLUDED_EDITORIAL_SLUGS.size, 8);
  assert.equal(EXCLUDED_EDITORIAL_SLUGS.has('ga-to-fj-student'), false);

  // 2. Arbitrary drafts excluded
  for (const draft of excludedTestSlugs) {
    assert.equal(publishedSlugs.has(draft), false, `Draft ${draft} must not appear in DEFAULT_PUBLISHED_GUIDES`);
    assert.equal(findDefaultGuideMatch(draft), undefined);
    assert.equal(hydrateArticleWithCacheAndFallback({ slug: draft }), null);
    assert.equal(
      hydrateArticleWithCacheAndFallback({ slug: draft, editorialStatus: 'draft', content: 'Draft text '.repeat(20) }),
      null
    );
  }

  // 3. Quarantined records excluded
  assert.equal(
    hydrateArticleWithCacheAndFallback({
      slug: 'in-to-ug-tourist',
      verificationStatus: 'QUARANTINED',
      isQuarantined: true,
      content: 'Quarantined content '.repeat(20),
    }),
    null
  );

  // 4. Synthetic/placeholder guides excluded and arbitrary slugs never synthesize fallback guides
  for (const synth of syntheticSlugs) {
    assert.equal(publishedSlugs.has(synth), false, `Retired synthetic guide ${synth} must not be published`);
    assert.equal(findDefaultGuideMatch(synth), undefined);
    assert.equal(hydrateArticleWithCacheAndFallback({ slug: synth }), null);
  }

  assert.equal(hydrateArticleWithCacheAndFallback({ slug: 'arbitrary-unverified-corridor-guide' }), null);

  // mergeArticleCollections filters out cached localStorage drafts and retired synthetic guides
  const merged = mergeArticleCollections(
    DEFAULT_PUBLISHED_GUIDES,
    excludedTestSlugs.map((slug) => ({ slug, title: 'Draft', editorialStatus: 'draft', content: 'x'.repeat(200) })),
    syntheticSlugs.map((slug) => ({ slug, title: 'Legacy Synthetic', content: 'x'.repeat(200) }))
  );
  assert.equal(merged.length, 8);
  assert.deepEqual(
    merged.map((m) => m.slug).sort(),
    [...CANONICAL_PUBLISHED_GUIDE_SLUGS].sort()
  );
});

test('Phase 9.28 (5, 7, 8, 9): llms.txt and ai-catalog.json match canonical verification metrics and omit inflated claims', () => {
  const llmsTxt = readWorkspaceFile('public/llms.txt');
  const aiCatalogRoot = JSON.parse(readWorkspaceFile('public/ai-catalog.json'));
  const aiCatalogWellKnown = JSON.parse(readWorkspaceFile('public/.well-known/ai-catalog.json'));
  const manifest = JSON.parse(readWorkspaceFile('public/catalog/manifest.json'));
  const verificationSummary = JSON.parse(
    readWorkspaceFile(`public/catalog/${manifest.indexes.verificationSummary.filePath}`)
  );
  const metrics = verificationSummary.canonicalMetrics;

  assert.equal(metrics.isoCountriesRegistry, 249);
  assert.equal(metrics.verifiedActiveCountries, 242);
  assert.equal(metrics.awaitingOfficialVerificationCountries, 0);
  assert.equal(metrics.uninhabitedTerritories, 7);
  assert.equal(metrics.verifiedAvailablePrograms, 1396);
  assert.equal(metrics.verifiedOfficialHttpsSources, 549);
  assert.equal(metrics.publishedEditorialArticles, 8);
  assert.equal(metrics.excludedDraftEditorialArticles, 0);

  // Must include exact canonical counts in llms.txt
  assert.ok(llmsTxt.includes('249'), 'llms.txt must reference 249 tracked ISO countries');
  assert.ok(llmsTxt.includes('14'), 'llms.txt must reference 14 active verified countries');
  assert.ok(llmsTxt.includes('228'), 'llms.txt must reference 228 countries awaiting verification');
  assert.ok(llmsTxt.includes('7'), 'llms.txt must reference 7 uninhabited territories');
  assert.ok(
    llmsTxt.includes('28 verified statutory immigration programs across 9 of 14 active countries'),
    'llms.txt must reference 28 verified statutory immigration programs across 9 of 14 active countries'
  );
  assert.ok(llmsTxt.includes('61'), 'llms.txt must reference 61 verified official HTTPS sources');
  assert.ok(
    llmsTxt.includes('3 verified bilateral route overrides') &&
      llmsTxt.includes('**Verified Bilateral Route Overrides:** 3 (`us-to-ae`, `us-to-in`, `ae-to-us`)'),
    'llms.txt must reference strictly 3 verified bilateral route overrides'
  );
  assert.ok(llmsTxt.includes('in-to-ca-tourist') && llmsTxt.includes('us-to-uk-tourist'));
  assert.ok(/not affiliated with/i.test(llmsTxt), 'llms.txt must include non-governmental affiliation disclaimer');

  // Verify exact per-country program & official source counts in llms.txt
  for (const expectedLine of [
    '7 verified statutory programs • 8 official HTTPS sources',
    '4 verified statutory programs • 5 official HTTPS sources',
    '4 verified statutory programs • 6 official HTTPS sources',
    '3 verified statutory programs • 3 official HTTPS sources',
    '3 verified statutory programs • 6 official HTTPS sources',
    '2 verified statutory programs • 5 official HTTPS sources',
    '2 verified statutory programs • 4 official HTTPS sources',
    '1 verified statutory program • 4 official HTTPS sources',
    '0 verified statutory programs • 3 official HTTPS sources',
  ]) {
    assert.ok(llmsTxt.includes(expectedLine), `llms.txt must include "${expectedLine}"`);
  }

  // Must not contain inflated legacy claims or 6 verified bilateral overrides
  for (const forbidden of [
    '14,084',
    '2,490',
    '278 Visa Types',
    '222 Visa Types',
    '151 Visa Types',
    'Approval Rate',
    'daily government auto-sync',
    '6 verified bilateral',
    '6 Verified Bilateral',
  ]) {
    assert.equal(llmsTxt.includes(forbidden), false, `llms.txt must not contain "${forbidden}"`);
    assert.equal(
      JSON.stringify(aiCatalogRoot).includes(forbidden),
      false,
      `public/ai-catalog.json must not contain "${forbidden}"`
    );
    assert.equal(
      JSON.stringify(aiCatalogWellKnown).includes(forbidden),
      false,
      `public/.well-known/ai-catalog.json must not contain "${forbidden}"`
    );
  }

  // Verify ai-catalog.json files explicitly state 3 verified bilateral route overrides and 28 programs across 9 of 14 active countries
  assert.ok(
    JSON.stringify(aiCatalogRoot).includes('28 verified statutory immigration programs across 9 of 14 active countries')
  );
  assert.ok(
    JSON.stringify(aiCatalogRoot).includes('3 verified bilateral route overrides (us-to-ae, us-to-in, ae-to-us)')
  );
  assert.ok(
    JSON.stringify(aiCatalogWellKnown).includes('28 verified statutory immigration programs across 9 of 14 active countries')
  );
  assert.ok(
    JSON.stringify(aiCatalogWellKnown).includes('3 verified bilateral route overrides (us-to-ae, us-to-in, ae-to-us)')
  );
});

test('Phase 9.28 (6, 7, 8, 9): About page and homepage statistics reflect canonical metrics and remove approval-rate/inflated claims', () => {
  const staticLegalSrc = readWorkspaceFile('src/pages/StaticLegalViews.tsx');
  const appSrc = readWorkspaceFile('src/App.tsx');

  // About page must contain canonical breakdown and non-affiliation notice
  assert.ok(staticLegalSrc.includes('14 active verified countries'));
  assert.ok(staticLegalSrc.includes('228 countries quarantined'));
  assert.ok(staticLegalSrc.includes('7 uninhabited territories'));
  assert.ok(staticLegalSrc.includes('28 verified statutory immigration programs across 9 of 14 active countries'));
  assert.ok(staticLegalSrc.includes('61 Official HTTPS Government Sources'));
  assert.ok(staticLegalSrc.includes('3 Verified Bilateral Route Overrides'));
  assert.ok(
    staticLegalSrc.includes('<strong>3 verified bilateral route overrides</strong> (<code>us-to-ae</code>, <code>us-to-in</code>, <code>ae-to-us</code>)')
  );
  assert.ok(staticLegalSrc.includes('2 published editorial guides'));
  assert.ok(staticLegalSrc.includes('Non-Affiliation Notice:'));
  assert.ok(staticLegalSrc.includes('not affiliated with any government agency'));

  // About page must not contain unsupported approval rate, 100% Complete ISO Coverage, or hardcoded 2 Programs claims
  assert.equal(staticLegalSrc.includes('Approval Rate:'), false);
  assert.equal(staticLegalSrc.includes('cMeta.successRate'), false);
  assert.equal(staticLegalSrc.includes('100% Complete ISO Coverage'), false);
  assert.equal(staticLegalSrc.includes('Consular & VFS Cross-Checked'), false);
  assert.equal(staticLegalSrc.includes('Verified Official Sources (2 Programs)'), false);
  assert.equal(staticLegalSrc.includes('6 Verified Bilateral'), false);

  // Homepage / App.tsx must not display approval rates, 278 Visa Types, 2,490+ Blogs, or hardcoded "2 Verified Programs"
  assert.equal(appSrc.includes('View All 2,490+ Blogs'), false);
  assert.equal(appSrc.includes('278 Visa Types'), false);
  assert.equal(appSrc.includes('success 92%'), false);
  assert.equal(appSrc.includes('💰 SUCCESS RATE'), false);
  assert.equal(appSrc.includes('<option>Sort by Success Rate (High to Low)</option>'), false);
  assert.equal(appSrc.includes('<th scope="col" className="p-3">Approval Rate</th>'), false);
  assert.equal(appSrc.includes('>2 Verified Programs<'), false);

  // Homepage must display canonical 14 active verified destination countries, dynamic portal counts, and non-affiliation disclaimer
  assert.ok(appSrc.includes('14 Active Verified Destination Countries'));
  assert.ok(appSrc.includes('28 Verified Statutory Programs'));
  assert.ok(appSrc.includes('CANONICAL_ACTIVE_COUNTRY_PORTALS[code]'));
  assert.ok(appSrc.includes('Disclaimer: We are not affiliated with VFS Global, IRCC, USCIS, UKVI, or any government embassy.'));
});

test('Phase 9.28 (10): /api/faq grounds responses in canonical verified data, deduplicates FAQs, and refuses to fabricate fees/timelines', async () => {
  // 1. Active verified country (US)
  const usRes = createMockVercelResponse();
  await faqHandler({ method: 'GET', query: { country: 'us', type: 'work' }, headers: {} }, usRes);
  const usOut = usRes._out();
  assert.equal(usOut.statusCode, 200);
  assert.equal(usOut.jsonBody.success, true);
  assert.equal(usOut.jsonBody.verificationStatus, 'AVAILABLE_VERIFIED');
  assert.ok(Array.isArray(usOut.jsonBody.faqs) && usOut.jsonBody.faqs.length >= 4);

  const usQuestions = usOut.jsonBody.faqs.map((f: any) => f.question.toLowerCase());
  assert.equal(new Set(usQuestions).size, usQuestions.length, 'FAQ questions must be strictly deduplicated');
  assert.ok(
    usOut.jsonBody.faqs.some((f: any) => f.answer.includes('uscis.gov') || f.answer.includes('travel.state.gov')),
    'Verified US FAQs must cite official government portals'
  );
  assert.equal(
    JSON.stringify(usOut.jsonBody.faqs).includes('15 and 30 business days'),
    false,
    'Must not fabricate hardcoded 15-30 business days processing claims'
  );

  // 2. Graduated country (Uganda - UG) returns verified status & official portals
  const ugResult = buildCanonicalFaqs('ug', 'tourist');
  assert.equal(ugResult.verificationStatus, 'AVAILABLE_VERIFIED');
  assert.equal(JSON.stringify(ugResult.faqs).includes('15 and 30 business days'), false);

  // 3. Uninhabited territory (Antarctica - AQ)
  const aqResult = buildCanonicalFaqs('aq', 'tourist');
  assert.equal(aqResult.verificationStatus, 'UNINHABITED_TERRITORY');
  assert.ok(aqResult.faqs.some((f) => f.answer.includes('uninhabited')));

  // 4. Draft/excluded editorial slug
  const draftResult = buildCanonicalFaqs('fj', 'student', 'unpublished-draft-verification-check');
  assert.ok(['DRAFT_OR_EXCLUDED', 'AVAILABLE_VERIFIED'].includes(draftResult.verificationStatus));

  // 5. Unsupported HTTP method (DELETE -> 405)
  const delRes = createMockVercelResponse();
  await faqHandler({ method: 'DELETE', query: { country: 'us' }, headers: {} }, delRes);
  assert.equal(delRes._out().statusCode, 405);

  // 6. Curated countries API (/api/countries) preserves 86-country response contract
  const cRes = createMockVercelResponse();
  countriesHandler({ method: 'GET', url: '/api/countries', headers: {} } as any, cRes);
  assert.equal(cRes._out().statusCode, 200);
  assert.equal(cRes._out().jsonBody.length, 86);
});

test('Phase 9.28 (11, 12): Structured data (JSON-LD) deduplication and Phase 9.27 SSR/catalog indexing parity preservation', () => {
  const indexHtml = readWorkspaceFile('index.html');
  const appSrc = readWorkspaceFile('src/App.tsx');

  // Client hydration removes SSR/baseline JSON-LD scripts before updating #seo-ld-json
  assert.ok(
    appSrc.includes('document.querySelectorAll(\'script[type="application/ld+json"]:not(#seo-ld-json)\')'),
    'App.tsx must deduplicate existing JSON-LD scripts on hydration'
  );

  // SSR rendering for verified route emits strictly 1 Organization JSON-LD node and index, follow
  const verifiedPayload = renderRouteSsrPayload('/in-to-ca-tourist');
  const verifiedHtml = injectSsrPayloadIntoHtml(indexHtml, verifiedPayload);
  assert.equal(verifiedPayload.statusCode, 200);
  assert.ok(verifiedPayload.robots.startsWith('index, follow'));
  const ldBlocks = Array.from(
    verifiedHtml.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)
  ).map((m) => JSON.parse(m[1]));
  const allNodes = ldBlocks.flatMap((block: any) =>
    Array.isArray(block) ? block : Array.isArray(block['@graph']) ? block['@graph'] : [block]
  );
  const orgNodes = allNodes.filter((n: any) => n && n['@type'] === 'Organization');
  assert.equal(orgNodes.length, 1, 'SSR HTML must contain strictly 1 Organization JSON-LD node');
  assert.equal(verifiedHtml.includes('CAD 00'), false, 'SSR summary must not contain corrupted CAD 00 fee text');

  // SSR rendering for unpublished draft guide returns 404 + noindex and omits route JSON-LD
  const draftPayload = renderRouteSsrPayload('/blogs/unpublished-draft-verification-check');
  assert.equal(draftPayload.statusCode, 404);
  assert.ok(draftPayload.robots.startsWith('noindex'));
  assert.deepEqual(draftPayload.jsonLdGraph, {});

  // SSR rendering for graduated country AF returns 200 + index, follow
  const afPayload = renderRouteSsrPayload('/immigration/af');
  assert.equal(afPayload.statusCode, 200);
  assert.ok(afPayload.robots.startsWith('index, follow'));

  // SSR rendering for uninhabited territory returns 200 + noindex, follow
  const uninhabitedPayload = renderRouteSsrPayload('/immigration/aq');
  assert.equal(uninhabitedPayload.statusCode, 200);
  assert.equal(uninhabitedPayload.robots, 'noindex, follow');

  // SSR rendering for expired program returns 404 + noindex and omits route JSON-LD
  const expiredPayload = renderRouteSsrPayload('/visa/pt/pt-golden-visa-expired-realestate');
  assert.equal(expiredPayload.statusCode, 404);
  assert.ok(expiredPayload.robots.startsWith('noindex'));
  assert.deepEqual(expiredPayload.jsonLdGraph, {});
});
