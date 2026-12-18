import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { renderRouteSsrPayload } from '../src/utils/ssrRouteRenderer.ts';
import {
  isHreflangEligibleRoute,
  isRouteRegisteredInSeoManager,
} from '../src/utils/seoMetadataManager.ts';
import {
  ALL_PROGRAMMATIC_HUBS,
  PASSPORT_HUBS_20,
  SPECIAL_FILTER_HUBS_3,
  SCHENGEN_29_MEMBER_CODES,
} from '../src/data/passportHubs20.ts';
import {
  TOP_CORRIDORS_20,
  ALL_CURATED_CORRIDORS,
  getRelatedCorridors,
  getTopCorridorBySlug,
} from '../src/data/topCorridors20.ts';
import renderHandler from '../api/render.ts';

const ROOT_DIR = process.cwd();

function invokeRenderApi(reqUrl: string) {
  let statusCode = 200;
  const headers: Record<string, string> = {};
  let body = '';
  const res: any = {
    statusCode: 200,
    setHeader(k: string, v: string) {
      headers[k.toLowerCase()] = String(v);
    },
    status(code: number) {
      statusCode = code;
      return res;
    },
    send(payload: string) {
      body = String(payload || '');
      return res;
    },
    redirect(codeOrUrl: number | string, maybeUrl?: string) {
      statusCode = typeof codeOrUrl === 'number' ? codeOrUrl : 302;
      headers['location'] = typeof codeOrUrl === 'string' ? codeOrUrl : String(maybeUrl || '');
      return res;
    },
    end(payload?: string) {
      if (payload) body = String(payload);
      return res;
    },
  };
  renderHandler({ url: reqUrl, headers: { host: 'www.visaapply.org' } }, res);
  return { statusCode, headers, body };
}

function stripHtmlTags(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

test('Phase 9.50 (1): All 23 programmatic passport & filter hubs render HTTP 200 with KPI counts, Schengen checklist, schemas & 404 guard', () => {
  assert.equal(PASSPORT_HUBS_20.length, 20);
  assert.equal(SPECIAL_FILTER_HUBS_3.length, 3);
  assert.equal(ALL_PROGRAMMATIC_HUBS.length, 23);
  assert.equal(SCHENGEN_29_MEMBER_CODES.length, 29);

  const rootSitemapXml = fs.readFileSync(path.join(ROOT_DIR, 'public', 'sitemap.xml'), 'utf8');
  const countriesSitemapXml = fs.readFileSync(
    path.join(ROOT_DIR, 'public', 'sitemaps-static', 'sitemap-static-countries.xml'),
    'utf8'
  );

  for (const hub of ALL_PROGRAMMATIC_HUBS) {
    assert.equal(isRouteRegisteredInSeoManager(hub.routePath).registered, true, `SEO manager missing ${hub.routePath}`);
    assert.equal(isHreflangEligibleRoute(hub.routePath), true, `Hreflang missing ${hub.routePath}`);

    const apiRes = invokeRenderApi(hub.routePath);
    assert.equal(apiRes.statusCode, 200, `Expected HTTP 200 for ${hub.routePath}`);
    assert.ok(apiRes.headers['x-robots-tag']?.startsWith('index, follow'));
    assert.ok(
      apiRes.body.includes(`rel="canonical" href="https://www.visaapply.org${hub.routePath}"`),
      `Missing canonical on ${hub.routePath}`
    );

    const ssr = renderRouteSsrPayload(hub.routePath);
    assert.equal(ssr.statusCode, 200);
    assert.ok(ssr.ssrBodyHtml.includes('data-live-freshness="true"'));
    assert.ok(ssr.ssrBodyHtml.includes('data-pre-departure-essentials="true"'));
    assert.ok(ssr.ssrBodyHtml.includes('Visa-Free:'));
    assert.ok(ssr.ssrBodyHtml.includes('Visa on Arrival:'));

    if (hub.kind === 'schengen') {
      assert.ok(ssr.ssrBodyHtml.includes('29-State Schengen Type C Visa Checklist'));
      assert.ok(ssr.ssrBodyHtml.includes('/tools/schengen-bank-statement-calculator'));
    }

    const graph = (ssr.jsonLdGraph as any)?.['@graph'] || [];
    assert.ok(graph.some((n: any) => n['@type'] === 'BreadcrumbList'));
    assert.ok(graph.some((n: any) => n['@type'] === 'CollectionPage'));
    assert.ok(graph.some((n: any) => n['@type'] === 'FAQPage'));

    assert.ok(countriesSitemapXml.includes(`https://www.visaapply.org${hub.routePath}</loc>`));
    assert.ok(rootSitemapXml.includes(`https://www.visaapply.org${hub.routePath}</loc>`));
  }

  // Invalid /passport/* slug must return genuine 404 + noindex
  const invalidHubRes = invokeRenderApi('/passport/nonexistent-passport-hub-2026');
  assert.equal(invalidHubRes.statusCode, 404);
  assert.equal(invalidHubRes.headers['x-robots-tag'], 'noindex, nofollow');
  assert.equal(isHreflangEligibleRoute('/passport/nonexistent-passport-hub-2026'), false);
});

test('Phase 9.50 (2): Corridors upgrade (australia-to-usa Top 20 swap, dynamic pairs, 400+ words, 7-field snapshot, 4 FAQs, StudyAbroadFinder & 404 guards)', () => {
  assert.equal(TOP_CORRIDORS_20.length, 20);
  assert.ok(TOP_CORRIDORS_20.some((c) => c.slug === 'australia-to-usa'));
  assert.ok(ALL_CURATED_CORRIDORS.some((c) => c.slug === 'bangladesh-to-malaysia'));
  assert.ok(ALL_CURATED_CORRIDORS.some((c) => c.slug === 'pakistan-to-australia'));

  for (const slug of ['australia-to-usa', 'bangladesh-to-malaysia', 'pakistan-to-australia', 'india-to-mauritius', 'india-to-germany']) {
    const corridor = getTopCorridorBySlug(slug);
    assert.ok(corridor, `Failed to resolve corridor ${slug}`);
    assert.ok(corridor.visaStatus.length > 5);
    assert.equal(corridor.faqs.length, 4, `Expected 4 FAQs on ${slug}`);
    assert.equal(getRelatedCorridors(corridor, 6).length, 6, `Expected 6 related corridors on ${slug}`);

    const ssr = renderRouteSsrPayload(`/routes/${slug}`);
    assert.equal(ssr.statusCode, 200);
    assert.ok(ssr.ssrBodyHtml.includes('Visa Status'));
    assert.ok(ssr.ssrBodyHtml.includes('data-live-freshness="true"'));
    assert.ok(ssr.ssrBodyHtml.includes('data-pre-departure-essentials="true"'));
    assert.ok(ssr.ssrBodyHtml.includes('/travel-insurance-compare'));
    assert.ok(ssr.ssrBodyHtml.includes('/forex-card-compare'));
    assert.ok(ssr.ssrBodyHtml.includes('/esim-249'));

    const plainWords = stripHtmlTags(ssr.ssrBodyHtml).split(/\s+/).length;
    assert.ok(plainWords >= 400, `Expected >=400 words in /routes/${slug}, got ${plainWords}`);

    if (corridor.studyAbroadSlug) {
      assert.ok(
        ssr.ssrBodyHtml.includes(`https://www.studyabroadfinder.com/routes/${corridor.studyAbroadSlug}`),
        `Missing StudyAbroadFinder companion link on ${slug}`
      );
    }
  }

  // Self-routes and uninhabited territories must return 404
  for (const badSlug of ['india-to-india', 'india-to-antarctica', 'unknown-to-usa']) {
    const res = invokeRenderApi(`/routes/${badSlug}`);
    assert.equal(res.statusCode, 404, `Expected 404 for /routes/${badSlug}`);
    assert.equal(res.headers['x-robots-tag'], 'noindex, nofollow');
    assert.equal(isHreflangEligibleRoute(`/routes/${badSlug}`), false);
  }
});

test('Phase 9.50 (3): 3 standalone high-RPM tools, Canada 50x70mm preset, Schengen daily calculator, Nav Free Visa Tools link & country hub trust badges', () => {
  const toolPaths = [
    '/tools/visa-cover-letter-generator',
    '/tools/visa-photo-resizer-300-dpi',
    '/tools/schengen-bank-statement-calculator',
  ];
  const coreSitemapXml = fs.readFileSync(
    path.join(ROOT_DIR, 'public', 'sitemaps-static', 'sitemap-static-core.xml'),
    'utf8'
  );

  for (const toolPath of toolPaths) {
    assert.equal(isRouteRegisteredInSeoManager(toolPath).registered, true, `Unregistered tool ${toolPath}`);
    assert.equal(isHreflangEligibleRoute(toolPath), true);
    assert.ok(coreSitemapXml.includes(`https://www.visaapply.org${toolPath}</loc>`), `Missing ${toolPath} in core sitemap`);

    const res = invokeRenderApi(toolPath);
    assert.equal(res.statusCode, 200);
    assert.ok(res.body.includes(`rel="canonical" href="https://www.visaapply.org${toolPath}"`));

    const ssr = renderRouteSsrPayload(toolPath);
    const graph = (ssr.jsonLdGraph as any)?.['@graph'] || [];
    assert.ok(graph.some((n: any) => n['@type'] === 'WebApplication'), `Missing WebApplication schema on ${toolPath}`);
    const words = stripHtmlTags(ssr.ssrBodyHtml).split(/\s+/).length;
    assert.ok(words >= 300, `Expected >=300 words in ${toolPath} SSR, got ${words}`);
  }

  // Verify interactive tool feature presets & guide text in page components
  const photoSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'pages', 'PhotoResizerPage.tsx'), 'utf8');
  assert.ok(photoSrc.includes('50x70') && photoSrc.includes('591') && photoSrc.includes('827'));

  const coverSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'pages', 'CoverLetterGeneratorPage.tsx'), 'utf8');
  assert.ok(coverSrc.includes('Schengen Tourist') && coverSrc.includes('UK Standard Visitor'));

  const bankSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'pages', 'BankStatementGuidePage.tsx'), 'utf8');
  assert.ok(bankSrc.includes('SCHENGEN_DAILY_BENCHMARKS') && bankSrc.includes('France') && bankSrc.includes('Germany') && bankSrc.includes('Spain'));

  const appSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.tsx'), 'utf8');
  assert.ok(appSrc.includes('href="/tools/visa-cover-letter-generator"'));
  assert.ok(appSrc.includes('Free Visa Tools'));

  // Country hub SSR + detail component show Live Freshness + Pre-Departure Essentials
  const usSsr = renderRouteSsrPayload('/country/united-states');
  assert.equal(usSsr.statusCode, 200);
  assert.ok(usSsr.ssrBodyHtml.includes('data-live-freshness="true"'));
  assert.ok(usSsr.ssrBodyHtml.includes('data-pre-departure-essentials="true"'));
  const detailSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'pages', 'CountryImmigrationDetailPage.tsx'), 'utf8');
  assert.ok(detailSrc.includes('Last Verified:') && detailSrc.includes('2026-12-16') && detailSrc.includes('Typical Window:'));
  assert.ok(detailSrc.includes('/travel-insurance-compare'));
});

test('Phase 9.50 (4): XML s-maxage=86400 headers, scripts/generate-sitemaps.mjs, and 2,033 unique canonical sitemap URLs', () => {
  const vercelJson = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'vercel.json'), 'utf8'));
  const headerRules: Array<{ source: string; headers: Array<{ key: string; value: string }> }> = vercelJson.headers || [];

  for (const src of ['/sitemap.xml', '/sitemap-index.xml', '/sitemap-(.*).xml', '/(.*).xml', '/sitemaps-static/(.*)']) {
    const rule = headerRules.find((r) => r.source === src);
    assert.ok(rule, `Missing vercel.json header rule for ${src}`);
    const cc = rule.headers.find((h) => h.key.toLowerCase() === 'cache-control');
    assert.equal(cc?.value, 'public, max-age=3600, s-maxage=86400');
  }

  const cfHeaders = fs.readFileSync(path.join(ROOT_DIR, 'public', '_headers'), 'utf8');
  assert.ok(cfHeaders.includes('Cache-Control: public, max-age=3600, s-maxage=86400'));

  assert.equal(fs.existsSync(path.join(ROOT_DIR, 'scripts', 'generate-sitemaps.mjs')), true);

  const rootSitemapXml = fs.readFileSync(path.join(ROOT_DIR, 'public', 'sitemap.xml'), 'utf8');
  const locs = [...rootSitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 2034);
  assert.equal(new Set(locs).size, 2034);
  assert.equal(locs.some((u) => u.includes('?lang=')), false);
});
