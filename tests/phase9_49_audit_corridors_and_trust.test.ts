import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import renderHandler from '../api/render.js';
import sitemapHandler from '../api/sitemap.js';
import { CANONICAL_ACTIVE_COUNTRY_CODES_14, CANONICAL_ACTIVE_COUNTRY_PORTALS } from '../src/data/canonicalSsrCatalog.js';
import { getCanonicalCountrySlug } from '../src/data/countrySlugRegistry.js';
import { TOP_CORRIDORS_20, getAllTopCorridorSlugs, getTopCorridorBySlug } from '../src/data/topCorridors20.js';
import { getSavedLanguage } from '../src/utils/autoLanguage.js';
import { isHreflangEligibleRoute, isRouteRegisteredInSeoManager } from '../src/utils/seoMetadataManager.js';
import { renderRouteSsrPayload } from '../src/utils/ssrRouteRenderer.js';

const ROOT_DIR = process.cwd();

function invokeRenderApi(
  reqUrl: string,
  query: Record<string, string> = { path: reqUrl.split('?')[0] },
  host = 'www.visaapply.org'
) {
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
    renderHandler({ url: reqUrl, query, headers: { host } }, res);
  } finally {
    if (prevEnv === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = prevEnv;
  }
  return { statusCode, headers, body };
}

function invokeSitemapApi(reqUrl: string) {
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
  sitemapHandler({ url: reqUrl }, res);
  return { statusCode, headers, body };
}

test('Phase 9.49 (1): Top 20 /routes/[slug] corridors render HTTP 200 with self-canonical, 6-field Quick Visa Snapshot, JSON-LD & sitemap inclusion', () => {
  assert.equal(TOP_CORRIDORS_20.length, 20);
  const slugs = getAllTopCorridorSlugs();
  assert.equal(slugs.length, 20);
  assert.equal(new Set(slugs).size, 20);

  const routesSitemapXml = fs.readFileSync(
    path.join(ROOT_DIR, 'public', 'sitemaps-static', 'sitemap-static-routes.xml'),
    'utf8'
  );
  const rootSitemapXml = fs.readFileSync(path.join(ROOT_DIR, 'public', 'sitemap.xml'), 'utf8');
  const rootLocs = [...rootSitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(rootLocs.length, 2034);

  for (const slug of slugs) {
    const corridor = getTopCorridorBySlug(slug);
    assert.ok(corridor, `Missing corridor spec for ${slug}`);
    const routePath = `/routes/${slug}`;

    assert.equal(isRouteRegisteredInSeoManager(routePath).registered, true, `SEO manager missing ${routePath}`);
    assert.equal(isHreflangEligibleRoute(routePath), true, `Hreflang missing ${routePath}`);

    const res = invokeRenderApi(routePath);
    assert.equal(res.statusCode, 200, `Expected HTTP 200 for ${routePath}`);
    assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
    assert.ok(
      res.body.includes(`rel="canonical" href="https://www.visaapply.org${routePath}"`),
      `Missing self-canonical on ${routePath}`
    );

    const ssr = renderRouteSsrPayload(routePath);
    assert.equal(ssr.statusCode, 200);
    for (const label of [
      '2026 Quick Visa Snapshot',
      'Official Portal Link',
      'Visa Fee',
      'Processing Time',
      'Proof of Funds',
      'Validity',
      'Stay Duration',
    ]) {
      assert.ok(ssr.ssrBodyHtml.includes(label), `${routePath} missing snapshot label "${label}"`);
    }
    assert.ok(ssr.ssrBodyHtml.includes(corridor.officialPortalUrl), `${routePath} missing official portal URL`);

    const graph = (ssr.jsonLdGraph as any)?.['@graph'] || [];
    assert.ok(graph.some((n: any) => n['@type'] === 'BreadcrumbList'), `${routePath} missing BreadcrumbList JSON-LD`);
    assert.ok(graph.some((n: any) => n['@type'] === 'Article'), `${routePath} missing Article JSON-LD`);
    assert.ok(graph.some((n: any) => n['@type'] === 'FAQPage'), `${routePath} missing FAQPage JSON-LD`);

    assert.ok(
      routesSitemapXml.includes(`https://www.visaapply.org${routePath}</loc>`),
      `Missing ${routePath} in sitemap-static-routes.xml`
    );
    assert.ok(
      rootSitemapXml.includes(`https://www.visaapply.org${routePath}</loc>`),
      `Missing ${routePath} in public/sitemap.xml`
    );
  }

  // Unknown corridor slug must return genuine HTTP 404 + noindex, nofollow
  const unknownRes = invokeRenderApi('/routes/nonexistent-corridor-xyz-2026');
  assert.equal(unknownRes.statusCode, 404);
  assert.equal(unknownRes.headers['x-robots-tag'], 'noindex, nofollow');
  assert.equal(isHreflangEligibleRoute('/routes/nonexistent-corridor-xyz-2026'), false);
});

test('Phase 9.49 (2): Homepage SSR and React App link all Top 20 corridors and standardize country count to 249 Countries & Territories', () => {
  const homeSsr = renderRouteSsrPayload('/');
  assert.equal(homeSsr.statusCode, 200);
  assert.ok(homeSsr.ssrBodyHtml.includes('Top 20 Most Searched Visa Corridors (2026)'));
  for (const corridor of TOP_CORRIDORS_20) {
    assert.ok(
      homeSsr.ssrBodyHtml.includes(`href="/routes/${corridor.slug}"`),
      `Homepage SSR missing Top 20 corridor link /routes/${corridor.slug}`
    );
  }

  const appSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.tsx'), 'utf8');
  assert.ok(appSrc.includes('Top 20 Most Searched Visa Corridors (2026)'));
  assert.ok(!appSrc.includes('All 242 Countries'), 'App.tsx must not contain stale All 242 Countries copy');

  const countryDirSsr = renderRouteSsrPayload('/country');
  assert.equal(countryDirSsr.statusCode, 200);
  assert.ok(countryDirSsr.title.includes('249 Countries & Territories'));

  // All 242 active verified hubs (including US and IN) must resolve without Pending Verification in SSR or portals
  for (const code of ['us', 'in', 'gb', 'ca', 'au', 'de']) {
    const portal = CANONICAL_ACTIVE_COUNTRY_PORTALS[code];
    assert.ok(portal?.officialDomain, `Expected verified portal domain for ${code}`);
    const ssrCountry = renderRouteSsrPayload(`/country/${getCanonicalCountrySlug(code)}`);
    assert.equal(ssrCountry.statusCode, 200);
    assert.ok(!ssrCountry.ssrBodyHtml.includes('Pending Verification'), `Country ${code} SSR must not say Pending Verification`);
    for (const label of ['Official Portal Link', 'Visa Fee', 'Processing Time', 'Proof of Funds', 'Validity', 'Stay Duration']) {
      assert.ok(ssrCountry.ssrBodyHtml.includes(label), `Country ${code} SSR missing snapshot label ${label}`);
    }
  }

  assert.equal(CANONICAL_ACTIVE_COUNTRY_CODES_14.length, 242);
});

test('Phase 9.49 (3): Legacy ?lang= query params 301-redirect cleanly without ?lang= in api/render.ts and server.ts; getSavedLanguage ignores ?lang=', () => {
  const redirectCases = [
    { reqUrl: '/?lang=de', query: { path: '/', lang: 'de' }, expected: 'https://www.visaapply.org/' },
    {
      reqUrl: '/country/canada?lang=es',
      query: { path: '/country/canada', lang: 'es' },
      expected: 'https://www.visaapply.org/country/canada',
    },
    {
      reqUrl: '/routes/india-to-usa-tourist-visa?lang=hi&ref=nav',
      query: { path: '/routes/india-to-usa-tourist-visa', lang: 'hi', ref: 'nav' },
      expected: 'https://www.visaapply.org/routes/india-to-usa-tourist-visa?ref=nav',
    },
  ];

  for (const rc of redirectCases) {
    const res = invokeRenderApi(rc.reqUrl, rc.query);
    assert.equal(res.statusCode, 301, `Expected 301 for ${rc.reqUrl}`);
    assert.equal(res.headers['location'], rc.expected);
    assert.equal(res.headers['x-robots-tag'], 'noindex, follow');
  }

  const serverSrc = fs.readFileSync(path.join(ROOT_DIR, 'server.ts'), 'utf8');
  assert.ok(serverSrc.includes("parsed.searchParams.has('lang')"), 'server.ts must strip ?lang= via 301 redirect');

  // Verify getSavedLanguage ignores ?lang= and falls back to localStorage manual preference or path prefix
  const origWindow = (globalThis as any).window;
  const origLocalStorage = (globalThis as any).localStorage;
  const origSessionStorage = (globalThis as any).sessionStorage;
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  };

  try {
    (globalThis as any).localStorage = mockStorage;
    (globalThis as any).sessionStorage = mockStorage;
    (globalThis as any).window = {
      location: { pathname: '/', search: '?lang=de' },
    };
    assert.equal(getSavedLanguage(), null, 'getSavedLanguage must ignore ?lang= query param');

    store.set('visaapply_manual_lang_v2', 'es');
    assert.equal(getSavedLanguage(), 'es', 'getSavedLanguage must honor saved localStorage language preference');

    (globalThis as any).window = {
      location: { pathname: '/fr/country/france', search: '' },
    };
    assert.equal(getSavedLanguage(), 'fr', 'getSavedLanguage must prioritize URL path prefix');
  } finally {
    (globalThis as any).window = origWindow;
    (globalThis as any).localStorage = origLocalStorage;
    (globalThis as any).sessionStorage = origSessionStorage;
  }
});

test('Phase 9.49 (4): Accessible header language button menu, TopFreeToolsStrip calculators, AdSense collapse & /sitemaps-static XML headers', () => {
  const appSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.tsx'), 'utf8');
  assert.ok(appSrc.includes('id="desktop-language-menu"'));
  assert.ok(appSrc.includes('aria-haspopup="menu"'));
  assert.equal(/<select[^>]*aria-label="Language"/i.test(appSrc), false, 'Header must use accessible button menu instead of raw <select>');

  const toolsSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'components', 'TopFreeToolsStrip.tsx'), 'utf8');
  assert.ok(toolsSrc.includes('href={t.path}'), 'TopFreeToolsStrip must render crawlable <a href={t.path}> cards');
  for (const toolHref of [
    '/tools/cost-calculator',
    '/tools/funds-calculator',
    '/tools/document-checklist',
    '/tools/stay-calculator',
  ]) {
    assert.ok(toolsSrc.includes(`path: '${toolHref}'`), `TopFreeToolsStrip missing ${toolHref}`);
  }

  const adSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'components', 'AdSenseBanner.tsx'), 'utf8');
  assert.ok(adSrc.includes('data-ad-status'));
  assert.ok(adSrc.includes('h-0 overflow-hidden m-0 p-0 border-0'));

  // /api/sitemap serving /sitemaps-static/*.xml strictly as XML with noindex header & no HTML fallback
  const routesXmlRes = invokeSitemapApi('/sitemaps-static/sitemap-static-routes.xml');
  assert.equal(routesXmlRes.statusCode, 200);
  assert.equal(routesXmlRes.headers['content-type'], 'application/xml; charset=utf-8');
  assert.equal(routesXmlRes.headers['x-robots-tag'], 'noindex, follow');
  assert.ok(routesXmlRes.body.includes('<urlset'));

  const missingXmlRes = invokeSitemapApi('/sitemaps-static/sitemap-static-nonexistent.xml');
  assert.equal(missingXmlRes.statusCode, 404);
  assert.equal(missingXmlRes.headers['x-robots-tag'], 'noindex, follow');
  assert.equal(missingXmlRes.body.includes('<html'), false);
});
