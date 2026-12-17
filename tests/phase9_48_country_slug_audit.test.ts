import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import renderHandler from '../api/render.js';
import {
  DYNAMIC_COUNTRY_PARAMS_ENABLED,
  getAllActiveCountrySlugs,
  getCountryBySlug,
  normalizeCountrySlugInput,
} from '../src/data/countrySlugRegistry.js';
import {
  isHreflangEligibleRoute,
  isRouteRegisteredInSeoManager,
  normalizeCanonicalUrl,
} from '../src/utils/seoMetadataManager.js';
import { renderRouteSsrPayload } from '../src/utils/ssrRouteRenderer.js';

const ROOT_DIR = process.cwd();

function invokeRenderApi(routePath: string, host = 'www.visaapply.org') {
  const prevEnv = process.env.VERCEL_ENV;
  process.env.VERCEL_ENV = 'production';
  const headers: Record<string, string> = {};
  let statusCode = 200;
  let body = '';
  const res = {
    setHeader(k: string, v: string) {
      headers[String(k).toLowerCase()] = String(v);
    },
    status(code: number) {
      statusCode = code;
      return this;
    },
    send(payload: string) {
      body = String(payload);
      return this;
    },
  };
  try {
    renderHandler({ url: routePath, query: { path: routePath }, headers: { host } }, res);
  } finally {
    if (prevEnv === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = prevEnv;
  }
  return { statusCode, headers, body };
}

test('Phase 9.48 (1): Key GSC /country/[slug] URLs return HTTP 200 with full SSR HTML, self-canonical, and JSON-LD', () => {
  const targetCases = [
    { path: '/country/united-states', canonical: 'https://www.visaapply.org/country/united-states', country: 'United States' },
    { path: '/country/united-kingdom', canonical: 'https://www.visaapply.org/country/united-kingdom', country: 'United Kingdom' },
    { path: '/country/australia', canonical: 'https://www.visaapply.org/country/australia', country: 'Australia' },
  ];

  for (const tc of targetCases) {
    const res = invokeRenderApi(tc.path);
    assert.equal(res.statusCode, 200, `Expected HTTP 200 for ${tc.path}`);
    assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'), `Expected index, follow for ${tc.path}`);
    assert.ok(
      res.body.includes(`rel="canonical" href="${tc.canonical}"`),
      `Missing canonical ${tc.canonical} on ${tc.path}`
    );
    assert.ok(res.body.includes(tc.country), `Missing country heading/content for ${tc.country}`);
    assert.ok(res.body.includes('aria-label="Official Government Portal and Processing Snapshot"'));

    const payload = renderRouteSsrPayload(tc.path);
    const graph = (payload.jsonLdGraph as any)?.['@graph'] || [];
    assert.ok(graph.some((n: any) => n['@type'] === 'WebPage'), `Missing WebPage schema on ${tc.path}`);
    assert.ok(graph.some((n: any) => n['@type'] === 'BreadcrumbList'), `Missing BreadcrumbList schema on ${tc.path}`);
    assert.ok(graph.some((n: any) => n['@type'] === 'CollectionPage'), `Missing CollectionPage schema on ${tc.path}`);
    assert.ok(graph.some((n: any) => n['@type'] === 'FAQPage'), `Missing FAQPage schema on ${tc.path}`);
    assert.equal(graph.some((n: any) => n['@type'] === 'GovernmentService'), false, 'Never emit GovernmentService');
  }
});

test('Phase 9.48 (2): getCountryBySlug normalizes hyphens, underscores, case, trailing slashes, ISO-2/3 codes, and common aliases', () => {
  assert.equal(DYNAMIC_COUNTRY_PARAMS_ENABLED, true);
  assert.equal(normalizeCountrySlugInput('  United_States/  '), 'united-states');

  const variants: Array<[string, string, string]> = [
    ['united-states', 'us', 'united-states'],
    ['united_states', 'us', 'united-states'],
    ['UNITED-STATES', 'us', 'united-states'],
    ['usa', 'us', 'united-states'],
    ['us', 'us', 'united-states'],
    ['united-kingdom', 'gb', 'united-kingdom'],
    ['uk', 'gb', 'united-kingdom'],
    ['great-britain', 'gb', 'united-kingdom'],
    ['gbr', 'gb', 'united-kingdom'],
    ['australia', 'au', 'australia'],
    ['aus', 'au', 'australia'],
    ['uae', 'ae', 'united-arab-emirates'],
    ['czechia', 'cz', 'czech-republic'],
    ['czech-republic', 'cz', 'czech-republic'],
    ['turkiye', 'tr', 'turkey'],
    ['cote-divoire', 'ci', 'cote-d-ivoire'],
  ];

  for (const [input, expectedCode, expectedCanonical] of variants) {
    const resolved = getCountryBySlug(input);
    assert.ok(resolved, `Failed to resolve country slug "${input}"`);
    assert.equal(resolved.code, expectedCode, `Unexpected ISO code for "${input}"`);
    assert.equal(resolved.canonicalSlug, expectedCanonical, `Unexpected canonical slug for "${input}"`);
  }

  // Trailing slash, uppercase, underscores in full SSR handler should return 200 (or 301->200) and never 404
  const slashRes = invokeRenderApi('/country/united-states/');
  assert.equal(slashRes.statusCode, 200);
  assert.ok(slashRes.body.includes('rel="canonical" href="https://www.visaapply.org/country/united-states"'));

  const underscoreRes = invokeRenderApi('/country/united_states');
  assert.equal(underscoreRes.statusCode, 200);
  assert.ok(underscoreRes.body.includes('rel="canonical" href="https://www.visaapply.org/country/united-states"'));

  const upperRes = renderRouteSsrPayload('/country/UNITED-STATES');
  assert.equal(upperRes.statusCode, 301);
  assert.equal(upperRes.redirectLocation, 'https://www.visaapply.org/country/united-states');

  const categoryRes = invokeRenderApi('/country/united-states/work');
  assert.equal(categoryRes.statusCode, 200);
  assert.ok(categoryRes.body.includes('rel="canonical" href="https://www.visaapply.org/country/united-states/work"'));
});

test('Phase 9.48 (3): All 242 active countries resolve HTTP 200 on /country/[slug]; uninhabited emit noindex, follow; unknown return 404', () => {
  const allSlugs = getAllActiveCountrySlugs();
  assert.equal(allSlugs.length, 242, `Expected 242 active country slugs, got ${allSlugs.length}`);

  for (const slug of allSlugs) {
    const ssr = renderRouteSsrPayload(`/country/${slug}`);
    assert.equal(ssr.statusCode, 200, `Expected HTTP 200 for /country/${slug}`);
    assert.ok(ssr.robots.startsWith('index, follow'), `Expected index, follow for /country/${slug}`);
    assert.equal(ssr.canonicalUrl, `https://www.visaapply.org/country/${slug}`);
    assert.ok(isRouteRegisteredInSeoManager(`/country/${slug}`).registered);
    assert.equal(isHreflangEligibleRoute(`/country/${slug}`), true);
  }

  const aqSsr = renderRouteSsrPayload('/country/antarctica');
  assert.equal(aqSsr.statusCode, 200);
  assert.equal(aqSsr.robots, 'noindex, follow');
  assert.equal(isHreflangEligibleRoute('/country/antarctica'), false);

  const missingSsr = invokeRenderApi('/country/nonexistent-xyz');
  assert.equal(missingSsr.statusCode, 404);
  assert.equal(missingSsr.headers['x-robots-tag'], 'noindex, nofollow');
});

test('Phase 9.48 (4): Legacy /countries/:slug and single-segment /visa/:slug 301 redirect while /visa/:country/:programId stays 200', () => {
  for (const legacyPath of ['/countries/united-states', '/visa/united-states', '/visa/us']) {
    const ssr = renderRouteSsrPayload(legacyPath);
    assert.equal(ssr.statusCode, 301, `Expected HTTP 301 for legacy path ${legacyPath}`);
    assert.equal(ssr.redirectLocation, 'https://www.visaapply.org/country/united-states');
  }

  const legacyCat = renderRouteSsrPayload('/countries/united-kingdom/work');
  assert.equal(legacyCat.statusCode, 301);
  assert.equal(legacyCat.redirectLocation, 'https://www.visaapply.org/country/united-kingdom/work');

  const programRes = invokeRenderApi('/visa/us/us-eb2-niw');
  assert.equal(programRes.statusCode, 200, 'Two-segment /visa/:country/:programId must NEVER redirect');
  assert.ok(programRes.body.includes('rel="canonical" href="https://www.visaapply.org/visa/us/us-eb2-niw"'));

  const vercelJson = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'vercel.json'), 'utf8'));
  const redirectSources = (vercelJson.redirects || []).map((r: any) => r.source);
  assert.ok(redirectSources.includes('/countries/:slug'));
  assert.ok(redirectSources.includes('/countries/:slug/:category'));
  assert.ok(redirectSources.includes('/visa/:slug'));

  const cfRedirects = fs.readFileSync(path.join(ROOT_DIR, 'public/_redirects'), 'utf8');
  assert.ok(cfRedirects.includes('/countries/:slug https://www.visaapply.org/country/:slug 301'));
  assert.ok(cfRedirects.includes('/visa/:slug https://www.visaapply.org/country/:slug 301'));

  assert.equal(
    normalizeCanonicalUrl('/country/united_states/'),
    'https://www.visaapply.org/country/united-states'
  );
  assert.equal(
    normalizeCanonicalUrl('/countries/australia'),
    'https://www.visaapply.org/country/australia'
  );
});

test('Phase 9.48 (5): Every single <loc> URL in public/sitemap.xml resolves HTTP 200 with indexable directives and includes all 242 /country/[slug] URLs with <lastmod>', () => {
  const sitemapXml = fs.readFileSync(path.join(ROOT_DIR, 'public', 'sitemap.xml'), 'utf8');
  const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 2007, `Expected 2,007 URLs in public/sitemap.xml, got ${locs.length}`);

  const urlBlocks = [...sitemapXml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
  assert.equal(urlBlocks.length, 2007);
  const lastmodByLoc = new Map<string, string>();
  for (const block of urlBlocks) {
    const locM = block.match(/<loc>([^<]+)<\/loc>/);
    const lmM = block.match(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/);
    assert.ok(locM && lmM, 'Every <url> block in sitemap.xml must include <loc> and YYYY-MM-DD <lastmod>');
    lastmodByLoc.set(locM[1], lmM[1]);
  }

  for (const slug of getAllActiveCountrySlugs()) {
    const expectedUrl = `https://www.visaapply.org/country/${slug}`;
    assert.ok(lastmodByLoc.has(expectedUrl), `Missing ${expectedUrl} in public/sitemap.xml`);
    assert.match(lastmodByLoc.get(expectedUrl) || '', /^\d{4}-\d{2}-\d{2}$/);
  }
  assert.ok(lastmodByLoc.has('https://www.visaapply.org/country'), 'Missing /country in public/sitemap.xml');

  for (const loc of locs) {
    assert.ok(loc.startsWith('https://www.visaapply.org'), `Non-canonical sitemap URL: ${loc}`);
    const relPath = loc.replace('https://www.visaapply.org', '') || '/';
    const ssr = renderRouteSsrPayload(relPath);
    assert.equal(ssr.statusCode, 200, `Sitemap URL ${loc} returned HTTP ${ssr.statusCode}`);
    assert.ok(ssr.robots.startsWith('index, follow'), `Sitemap URL ${loc} had robots=${ssr.robots}`);
  }
});

test('Phase 9.48 (6): App.tsx & CountryImmigrationDetailPage wire /country and /country/[slug] cleanly', () => {
  const appSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.tsx'), 'utf8');
  const detailSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'pages', 'CountryImmigrationDetailPage.tsx'), 'utf8');

  assert.ok(appSrc.includes('getCountryBySlug'), 'App.tsx must use getCountryBySlug');
  assert.ok(appSrc.includes('CountryDirectoryPage'), 'App.tsx must wire CountryDirectoryPage');
  assert.ok(appSrc.includes('isCountryDirectory'), 'App.tsx must match /country index route');
  assert.ok(appSrc.includes('countrySlugMatch'), 'App.tsx must route countrySlugMatch');
  assert.ok(appSrc.includes('canonicalBasePath={`/country/${countrySlugMatch.country.canonicalSlug}`}'));
  assert.ok(detailSrc.includes('canonicalBasePath?: string'));
  assert.ok(detailSrc.includes("const parentHubHref = isCanonicalSlugRoute ? '/country' : '/immigration'"));
});

test('Phase 9.48 (7): /country and /country/ return HTTP 200 with all 242 country links and zero-404 breadcrumbs', () => {
  for (const dirPath of ['/country', '/country/']) {
    const res = invokeRenderApi(dirPath);
    assert.equal(res.statusCode, 200, `Expected HTTP 200 for ${dirPath}`);
    assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'), `Expected index, follow for ${dirPath}`);
    assert.ok(
      res.body.includes('rel="canonical" href="https://www.visaapply.org/country"'),
      `Expected self-canonical on ${dirPath}`
    );
    assert.ok(res.body.includes('All 249 Countries &amp; Territories Official Visa Portals'), `Expected directory heading on ${dirPath}`);

    const allSlugs = getAllActiveCountrySlugs();
    for (const slug of allSlugs) {
      assert.ok(res.body.includes(`href="/country/${slug}"`), `Missing /country/${slug} link on ${dirPath}`);
    }
  }

  const routesToCheckBreadcrumbs = [
    '/country',
    '/country/united-states',
    '/country/united-kingdom',
    '/country/australia',
    '/country/united-states/work',
  ];

  for (const routePath of routesToCheckBreadcrumbs) {
    const payload = renderRouteSsrPayload(routePath);
    assert.equal(payload.statusCode, 200);
    const graph = (payload.jsonLdGraph as any)?.['@graph'] || [];
    assert.ok(graph.some((n: any) => n['@type'] === 'CollectionPage'), `Missing CollectionPage JSON-LD on ${routePath}`);
    const breadcrumbNode = graph.find((n: any) => n['@type'] === 'BreadcrumbList');
    assert.ok(breadcrumbNode, `Missing BreadcrumbList JSON-LD on ${routePath}`);

    for (const elem of breadcrumbNode.itemListElement || []) {
      const itemUrl = String(elem.item || '');
      assert.ok(itemUrl.startsWith('https://www.visaapply.org'), `Invalid breadcrumb item URL: ${itemUrl}`);
      const rel = itemUrl.replace('https://www.visaapply.org', '') || '/';
      const targetRes = invokeRenderApi(rel);
      assert.equal(targetRes.statusCode, 200, `Breadcrumb URL ${itemUrl} on ${routePath} returned HTTP ${targetRes.statusCode}`);
    }

    const hrefMatches = [...payload.ssrBodyHtml.matchAll(/<nav[^>]*aria-label="Breadcrumb"[\s\S]*?<\/nav>/gi)];
    assert.ok(hrefMatches.length > 0, `Expected visible Breadcrumb nav on ${routePath}`);
    const anchorHrefs = [...hrefMatches[0][0].matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    for (const href of anchorHrefs) {
      const targetRes = invokeRenderApi(href);
      assert.equal(targetRes.statusCode, 200, `Visible breadcrumb link ${href} on ${routePath} returned HTTP ${targetRes.statusCode}`);
    }
  }
});

test('Phase 9.48 (8): Homepage nav/footer link to /country and every /country/[slug] has 6 Related Country Visa Guides creating multi-incoming link mesh across all 242 nations', () => {
  const appSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.tsx'), 'utf8');
  assert.ok(
    /<nav\s+aria-label="Primary navigation"[\s\S]*href="\/country"[\s\S]*All 249 Countries Directory[\s\S]*<\/nav>/i.test(appSrc),
    'App.tsx desktop navigation must include direct <a href="/country">All 249 Countries Directory</a> link'
  );
  assert.ok(
    /<footer[\s\S]*href="\/country"[\s\S]*All 249 Countries Directory[\s\S]*<\/footer>/i.test(appSrc),
    'App.tsx footer must include direct <a href="/country">All 249 Countries Directory</a> link'
  );

  const homeSsr = renderRouteSsrPayload('/');
  assert.ok(
    /<nav\s+aria-label="Primary navigation"[\s\S]*href="\/country"[\s\S]*All 249 Countries Directory[\s\S]*<\/nav>/i.test(homeSsr.ssrBodyHtml),
    'Homepage SSR navigation must include <a href="/country">All 249 Countries Directory</a>'
  );
  assert.ok(
    /<footer[\s\S]*href="\/country"[\s\S]*All 249 Countries Directory[\s\S]*<\/footer>/i.test(homeSsr.ssrBodyHtml),
    'Homepage SSR footer must include <a href="/country">All 249 Countries Directory</a>'
  );

  const allSlugs = getAllActiveCountrySlugs();
  const incomingCounts = new Map<string, number>();
  for (const s of allSlugs) incomingCounts.set(s, 0);

  for (const slug of allSlugs) {
    const ssr = renderRouteSsrPayload(`/country/${slug}`);
    assert.equal(ssr.statusCode, 200);
    const sectionMatch = ssr.ssrBodyHtml.match(/<section\s+aria-label="Related Country Visa Guides"[\s\S]*?<\/section>/i);
    assert.ok(sectionMatch, `Missing Related Country Visa Guides section on /country/${slug}`);
    assert.ok(sectionMatch[0].includes('Related Country Visa Guides'));

    const relatedLinks = [...sectionMatch[0].matchAll(/href="\/country\/([^"]+)"/g)].map((m) => m[1]);
    assert.equal(relatedLinks.length, 6, `Expected 6 related links on /country/${slug}, got ${relatedLinks.length}`);
    assert.equal(new Set(relatedLinks).size, 6, `Expected 6 distinct related links on /country/${slug}`);
    assert.equal(relatedLinks.includes(slug), false, `Related links on /country/${slug} must not self-link`);

    for (const targetSlug of relatedLinks) {
      assert.ok(incomingCounts.has(targetSlug), `Unknown related slug ${targetSlug} on /country/${slug}`);
      incomingCounts.set(targetSlug, (incomingCounts.get(targetSlug) || 0) + 1);
    }
  }

  for (const slug of allSlugs) {
    const count = incomingCounts.get(slug) || 0;
    assert.ok(count >= 4, `Expected >= 4 incoming /country/[slug] links for ${slug}, got ${count}`);
  }
});
