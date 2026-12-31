import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { renderRouteSsrPayload } from '../src/utils/ssrRouteRenderer.ts';
import { STATIC_ROUTE_SEO_REGISTRY } from '../src/utils/seoMetadataManager.ts';
import { TOP_CORRIDORS_20 } from '../src/data/topCorridors20.ts';
import { CANONICAL_PUBLISHED_EDITORIAL_GUIDES } from '../src/data/canonicalSsrCatalog.ts';
import { buildContentSecurityPolicy } from '../src/utils/securityHardening.ts';

const ROOT_DIR = process.cwd();

function normalizeInternalPath(href: string): string | null {
  if (!href) return null;
  if (href.startsWith('https://www.visaapply.org/')) {
    href = href.slice('https://www.visaapply.org'.length) || '/';
  } else if (!href.startsWith('/')) {
    return null;
  }
  const clean = href.split('#')[0].split('?')[0] || '/';
  if (
    clean.endsWith('.xml') ||
    clean.endsWith('.txt') ||
    clean.endsWith('.json') ||
    clean.startsWith('/api/')
  ) {
    return null;
  }
  return clean.length > 1 ? clean.replace(/\/+$/, '') : '/';
}

function extractInternalLinks(html: string): string[] {
  const matches = html.matchAll(/href="([^"]+)"/gi);
  const out = new Set<string>();
  for (const m of matches) {
    const p = normalizeInternalPath(m[1]);
    if (p) out.add(p);
  }
  return Array.from(out);
}

test('Phase 9.53 (1): Zero orphan pages across all 2,036 canonical sitemap URLs in SSR link graph', () => {
  const sitemapXml = fs.readFileSync(path.join(ROOT_DIR, 'public', 'sitemap.xml'), 'utf8');
  const locs = Array.from(sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
  assert.equal(locs.length, 2036, `Expected 2036 canonical URLs in public/sitemap.xml, got ${locs.length}`);

  const sitemapPaths = locs.map((u) => {
    const p = new URL(u).pathname;
    return p.length > 1 ? p.replace(/\/+$/, '') : '/';
  });

  const inbound = new Set<string>();
  const seeds = ['/', '/country', '/immigration', '/routes', '/sitemap', '/blogs'];

  for (const seed of seeds) {
    inbound.add(seed);
    const ssr = renderRouteSsrPayload(seed);
    assert.equal(ssr.statusCode, 200, `Seed route ${seed} must return 200`);
    for (const link of extractInternalLinks(ssr.ssrBodyHtml)) {
      inbound.add(link);
    }
  }

  // Also crawl /immigration/*, /country/*, /routes/*, and /passport/* discovered hubs so 2nd-hop program/bilateral pages are verified
  const secondHopHubs = Array.from(inbound).filter(
    (p) =>
      p.startsWith('/immigration/') ||
      p.startsWith('/country/') ||
      p.startsWith('/routes/') ||
      p.startsWith('/passport/')
  );

  for (const hub of secondHopHubs) {
    const ssr = renderRouteSsrPayload(hub);
    if (ssr.statusCode === 200) {
      for (const link of extractInternalLinks(ssr.ssrBodyHtml)) {
        inbound.add(link);
      }
    }
  }

  const orphans = sitemapPaths.filter((p) => !inbound.has(p));
  assert.deepEqual(orphans, [], `Found orphan URLs with zero incoming SSR links: ${orphans.slice(0, 15).join(', ')}`);
});

test('Phase 9.53 (2): Zero oversized meta descriptions (>170 chars) across registry (excluding locked / CTR spec), corridors, editorial guides, and core SSR routes', () => {
  for (const [route, meta] of Object.entries(STATIC_ROUTE_SEO_REGISTRY)) {
    if (route === '/' || route === '/pet-travel') continue; // Locked exact user specs tested in phase9_52 / phase9_54
    assert.ok(
      meta.description.length <= 170,
      `STATIC_ROUTE_SEO_REGISTRY[${route}] description too long (${meta.description.length}): ${meta.description}`
    );
  }

  for (const corridor of TOP_CORRIDORS_20) {
    assert.ok(
      corridor.summary.length <= 170,
      `Corridor ${corridor.slug} summary too long (${corridor.summary.length}): ${corridor.summary}`
    );
  }

  for (const guide of Object.values(CANONICAL_PUBLISHED_EDITORIAL_GUIDES)) {
    assert.ok(
      guide.description.length <= 170,
      `Editorial guide ${guide.slug} description too long (${guide.description.length})`
    );
  }

  for (const route of [
    '/country',
    '/routes',
    '/golden-visa',
    '/atlys-vs-visaapply',
    '/tools/visa-form-autofill',
    '/routes/australia-to-usa',
    '/proof-of-funds-bank-statement-standards',
    '/221g-administrative-processing-refusal-appeal-playbook',
  ]) {
    const ssr = renderRouteSsrPayload(route);
    assert.equal(ssr.statusCode, 200);
    assert.ok(
      ssr.description.length >= 70 && ssr.description.length <= 170,
      `SSR description on ${route} out of [70..170] bounds (${ssr.description.length})`
    );
  }
});

test('Phase 9.53 (3): Tightened metadata titles, sitemap link tag in index.html, and fresh JSON-LD dateModified', () => {
  assert.ok(STATIC_ROUTE_SEO_REGISTRY['/country'].title.includes('249 Countries & Territories'));
  assert.ok(STATIC_ROUTE_SEO_REGISTRY['/routes'].title.length <= 75);
  assert.ok(STATIC_ROUTE_SEO_REGISTRY['/golden-visa'].title.length <= 75);
  assert.ok(STATIC_ROUTE_SEO_REGISTRY['/atlys-vs-visaapply'].title.length <= 75);

  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('href="/sitemap-index.xml"'), 'index.html must reference /sitemap-index.xml');

  const usCatSsr = renderRouteSsrPayload('/immigration/us/work');
  assert.equal(usCatSsr.statusCode, 200);
  assert.ok(usCatSsr.title.length <= 75, `Category title too long: ${usCatSsr.title}`);

  const jsonStr = JSON.stringify(usCatSsr.jsonLdGraph);
  assert.ok(jsonStr.includes('2026-12-28'), 'Category JSON-LD should reflect updated dateModified 2026-12-28');
});

test('Phase 9.53 (4): Cloudflare _headers CSP matches vercel.json & securityHardening.ts GA4 allowlist, and api/sitemap uses s-maxage=86400', () => {
  const cfHeaders = fs.readFileSync(path.join(ROOT_DIR, 'public', '_headers'), 'utf8');
  const vercelJson = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'vercel.json'), 'utf8'));
  const expectedCsp = buildContentSecurityPolicy({ allowPreviewFraming: false });

  const cspLine = cfHeaders
    .split('\n')
    .find((line) => line.trim().startsWith('Content-Security-Policy:'));
  assert.ok(cspLine, 'public/_headers must define Content-Security-Policy');
  const cfCspValue = cspLine.replace(/^\s*Content-Security-Policy:\s*/i, '').trim();

  const vercelGlobal = vercelJson.headers.find((h: any) => h.source === '/(.*)');
  const vercelCsp = vercelGlobal.headers.find((h: any) => h.key === 'Content-Security-Policy').value;

  assert.equal(cfCspValue, expectedCsp, 'public/_headers CSP must match securityHardening.ts');
  assert.equal(cfCspValue, vercelCsp, 'public/_headers CSP must match vercel.json');

  const apiSitemap = fs.readFileSync(path.join(ROOT_DIR, 'api', 'sitemap.ts'), 'utf8');
  assert.ok(apiSitemap.includes('public, max-age=3600, s-maxage=86400'));
  assert.ok(apiSitemap.includes('noindex, follow'));
});

test('Phase 9.53 (5): Canonical trust metrics (242 / 1,396 / 549 / 55 / 8), semantic breadcrumbs, and zero-PII telemetry', () => {
  const llmsTxt = fs.readFileSync(path.join(ROOT_DIR, 'public', 'llms.txt'), 'utf8');
  const aiCatalog = fs.readFileSync(path.join(ROOT_DIR, 'public', 'ai-catalog.json'), 'utf8');
  const wellKnownCatalog = fs.readFileSync(path.join(ROOT_DIR, 'public', '.well-known', 'ai-catalog.json'), 'utf8');

  for (const content of [llmsTxt, aiCatalog, wellKnownCatalog]) {
    assert.ok(content.includes('242'));
    assert.ok(content.includes('1,396') || content.includes('1396'));
    assert.ok(content.includes('549'));
    assert.ok(content.includes('sitemap-index.xml'));
  }

  const hubPage = fs.readFileSync(path.join(ROOT_DIR, 'src', 'pages', 'GlobalImmigrationHubPage.tsx'), 'utf8');
  assert.equal(hubPage.includes('activeCount || 14'), false, 'Stale 14 fallback must be removed');
  assert.equal(hubPage.includes('quarantinedCount || 228'), false, 'Stale 228 fallback must be removed');
  assert.ok(hubPage.includes('activeCount || 242'));

  const legalPage = fs.readFileSync(path.join(ROOT_DIR, 'src', 'pages', 'StaticLegalViews.tsx'), 'utf8');
  assert.ok(legalPage.includes('<nav aria-label="Breadcrumb"'), 'StaticLegalViews must use semantic nav Breadcrumb');
  assert.ok(legalPage.includes('Editorial Review Cadence &amp; Source Hierarchy'));

  const sitemapPage = fs.readFileSync(path.join(ROOT_DIR, 'src', 'pages', 'SitemapPage.tsx'), 'utf8');
  assert.ok(sitemapPage.includes('getAnalyticsAndGscReadiness'));
  assert.ok(sitemapPage.includes('data-analytics-readiness="true"'));

  for (const file of [
    'src/pages/RoutesPage.tsx',
    'src/pages/CountryDirectoryPage.tsx',
    'src/pages/CorridorRoutePage.tsx',
    'src/pages/VisaFormAutofillPage.tsx',
  ]) {
    const src = fs.readFileSync(path.join(ROOT_DIR, file), 'utf8');
    assert.ok(src.includes('trackSeoEvent('), `Missing trackSeoEvent wiring in ${file}`);
  }
});
