import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import renderHandler from '../api/render.js';
import guidesHandler from '../api/guides.js';
import {
  CANONICAL_PUBLISHED_GUIDE_SLUGS,
  DEFAULT_PUBLISHED_GUIDES,
  EXCLUDED_EDITORIAL_SLUGS,
} from '../src/data/defaultArticles.js';
import {
  CANONICAL_DRAFT_EDITORIAL_SLUGS,
  CANONICAL_PUBLISHED_EDITORIAL_GUIDES,
} from '../src/data/canonicalSsrCatalog.js';
import { getVerifiedEditorialGuideSlugs } from '../src/data/blogGenerator.js';
import { renderRouteSsrPayload } from '../src/utils/ssrRouteRenderer.js';
import {
  AD_FREE_TRUST_ROUTES,
  isAdFreeTrustRoute,
  resolveAdSenseClient,
  resolveAdSenseSlot,
} from '../src/components/AdSenseBanner.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

const EXPECTED_8_EDITORIAL_SLUGS = [
  '221g-administrative-processing-refusal-appeal-playbook',
  'ga-to-fj-student',
  'ga-to-fj-work',
  'in-to-ca-tourist',
  'jp-to-ae-business',
  'proof-of-funds-bank-statement-standards',
  'schengen-90-180-ees-etias-guide',
  'us-to-uk-tourist',
];

function invokeRenderApi(requestPath: string) {
  let statusCode = 200;
  const headers: Record<string, string> = {};
  let body = '';

  const req: any = {
    method: 'GET',
    url: `/api/render?path=${encodeURIComponent(requestPath)}`,
    query: { path: requestPath },
    headers: { host: 'www.visaapply.org' },
  };
  const res: any = {
    status(code: number) {
      statusCode = code;
      return res;
    },
    setHeader(name: string, value: string) {
      headers[name.toLowerCase()] = String(value);
      return res;
    },
    send(payload: string) {
      body = String(payload || '');
      return res;
    },
    end() {
      return res;
    },
  };

  renderHandler(req, res);
  return { statusCode, headers, body };
}

test('Phase 9.41 (1): All 8 editorial guides are published, fact-checked with official HTTPS sources, and 0 drafts remain', () => {
  const publishedDir = path.join(ROOT_DIR, 'data', 'editorial', 'published');
  const draftsDir = path.join(ROOT_DIR, 'data', 'editorial', 'drafts');

  const publishedMdFiles = fs
    .readdirSync(publishedDir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, ''))
    .sort();
  const draftMdFiles = fs.readdirSync(draftsDir).filter((f) => f.endsWith('.md'));

  assert.deepEqual(publishedMdFiles, EXPECTED_8_EDITORIAL_SLUGS);
  assert.equal(draftMdFiles.length, 0, 'All 3 prior draft guides must be graduated to published');

  assert.deepEqual([...CANONICAL_PUBLISHED_GUIDE_SLUGS].sort(), EXPECTED_8_EDITORIAL_SLUGS);
  assert.deepEqual([...getVerifiedEditorialGuideSlugs()].sort(), EXPECTED_8_EDITORIAL_SLUGS);
  assert.equal(DEFAULT_PUBLISHED_GUIDES.length, 8);
  assert.equal(CANONICAL_DRAFT_EDITORIAL_SLUGS.size, 0);
  assert.deepEqual(Object.keys(CANONICAL_PUBLISHED_EDITORIAL_GUIDES).sort(), EXPECTED_8_EDITORIAL_SLUGS);

  for (const slug of ['ga-to-fj-student', 'ga-to-fj-work', 'jp-to-ae-business']) {
    assert.equal(EXCLUDED_EDITORIAL_SLUGS.has(slug), false);
  }

  for (const guide of DEFAULT_PUBLISHED_GUIDES) {
    assert.equal(guide.editorialStatus, 'published');
    assert.ok(Array.isArray(guide.officialReferences) && guide.officialReferences.length >= 1);
    for (const ref of guide.officialReferences) {
      assert.ok(ref.url.startsWith('https://'), `Official reference on ${guide.slug} must use HTTPS`);
    }
  }

  // /api/guides returns all 8 published guides
  let statusCode = 200;
  let jsonBody: any;
  const mockRes: any = {
    status(c: number) {
      statusCode = c;
      return mockRes;
    },
    setHeader() {
      return mockRes;
    },
    json(payload: any) {
      jsonBody = payload;
      return mockRes;
    },
    end() {
      return mockRes;
    },
  };
  guidesHandler({ method: 'GET', url: '/api/guides', headers: {} } as any, mockRes);
  assert.equal(statusCode, 200);
  assert.equal(jsonBody.total, 8);
  assert.deepEqual(jsonBody.drafts, []);
  assert.deepEqual(
    jsonBody.published.map((g: any) => g.slug).sort(),
    EXPECTED_8_EDITORIAL_SLUGS
  );
});

test('Phase 9.41 (2): All 8 published guides emit HTTP 200, index/follow, canonical, hreflang, Article & FAQPage JSON-LD in SSR', () => {
  for (const slug of EXPECTED_8_EDITORIAL_SLUGS) {
    for (const routePath of [`/${slug}`, `/blog/${slug}`, `/blogs/${slug}`]) {
      const ssr = renderRouteSsrPayload(routePath);
      assert.equal(ssr.statusCode, 200, `Expected HTTP 200 for ${routePath}`);
      assert.ok(ssr.robots.startsWith('index, follow'), `Expected index, follow for ${routePath}`);
      assert.equal(ssr.canonicalUrl, `https://www.visaapply.org${routePath}`);

      const graph = (ssr.jsonLdGraph as any)['@graph'];
      assert.ok(Array.isArray(graph), `Expected @graph JSON-LD array for ${routePath}`);
      const types = graph.map((node: any) => node['@type']);
      assert.ok(types.includes('Article'), `Missing Article JSON-LD on ${routePath}`);
      assert.ok(types.includes('FAQPage'), `Missing FAQPage JSON-LD on ${routePath}`);
      assert.ok(types.includes('BreadcrumbList'), `Missing BreadcrumbList JSON-LD on ${routePath}`);

      const faqNode = graph.find((node: any) => node['@type'] === 'FAQPage');
      assert.ok(Array.isArray(faqNode.mainEntity) && faqNode.mainEntity.length >= 2);

      const rendered = invokeRenderApi(routePath);
      assert.equal(rendered.statusCode, 200);
      assert.ok(rendered.headers['x-robots-tag']?.startsWith('index, follow'));
      assert.ok(rendered.body.includes(`rel="canonical" href="https://www.visaapply.org${routePath}"`));
      assert.ok(rendered.body.includes('hreflang="en"'));
      assert.ok(rendered.body.includes('hreflang="x-default"'));
      assert.ok(rendered.body.includes('data-published-editorial="true"'));
    }
  }

  // Verify static editorial sitemap contains all 8 published guides
  const editorialSitemap = fs.readFileSync(
    path.join(ROOT_DIR, 'public', 'sitemaps-static', 'sitemap-static-editorial.xml'),
    'utf8'
  );
  for (const slug of EXPECTED_8_EDITORIAL_SLUGS) {
    assert.ok(
      editorialSitemap.includes(`https://www.visaapply.org/${slug}`),
      `sitemap-static-editorial.xml must contain /${slug}`
    );
  }
});

test('Phase 9.41 (3): Desktop header breakpoint polish (1024/1280/1340px) and Arabic RTL logical alignment', () => {
  const appSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.tsx'), 'utf8');

  // Logical RTL-safe classes replace hardcoded left positioning/alignment
  assert.ok(appSrc.includes('focus:start-2'), 'Skip link must use logical focus:start-2 for RTL');
  assert.ok(
    appSrc.includes('id="desktop-services-menu" className="absolute top-full start-0 w-72 max-w-[calc(100vw-2rem)]'),
    'Services dropdown must use logical start-0 and viewport-safe max-width'
  );
  assert.equal(
    appSrc.includes('id="desktop-services-menu" className="absolute top-full left-0'),
    false,
    'Services dropdown must not hardcode left-0'
  );

  // Crisp compact top-level nav labels avoid mid-word truncation and horizontal overflow at 1024px–1340px
  assert.ok(
    appSrc.includes('aria-label="Global Immigration Hub — 249 Countries"') &&
      appSrc.includes('<span>Immigration</span>'),
    'Desktop top-level nav must use crisp non-truncating labels with full aria-label context'
  );
  assert.ok(
    appSrc.includes('hidden sm:flex lg:hidden xl:flex items-center gap-1 xl:gap-1.5 bg-[#072963]'),
    'Secondary geo indicator should collapse at tight 1024px–1279px desktop breakpoint to preserve nav breathing room'
  );
  assert.ok(appSrc.includes("dir={uiLang === 'ar' ? 'rtl' : 'ltr'}"), 'Arabic RTL direction must remain intact');
});

test('Phase 9.41 (4): AdSense placement slot resolution and strict trust/legal/admin route suppression', () => {
  assert.equal(resolveAdSenseClient(), 'ca-pub-9048615701580913');
  assert.equal(resolveAdSenseSlot('footer', '1234567890'), '1234567890');
  assert.equal(resolveAdSenseSlot('footer'), 'auto');
  assert.equal(resolveAdSenseSlot('article'), 'auto');

  const suppressedPaths = [
    ...AD_FREE_TRUST_ROUTES,
    '/admin/login',
    '/admin/dashboard',
    '/ar/privacy',
    '/hi/terms',
    '/fr/about',
    '/de/verification',
    '/es/audit',
  ];
  for (const p of suppressedPaths) {
    assert.equal(isAdFreeTrustRoute(p), true, `AdSense MUST be suppressed on trust/legal/admin route ${p}`);
  }

  const allowedContentPaths = [
    '/',
    '/blogs',
    '/in-to-ca-tourist',
    '/schengen-90-180-ees-etias-guide',
    '/immigration/us',
    '/flights',
  ];
  for (const p of allowedContentPaths) {
    assert.equal(isAdFreeTrustRoute(p), false, `AdSense should remain eligible on content route ${p}`);
  }

  // App.tsx guards AdSenseBanner render with isAdFreeTrustRoute(routePath)
  const appSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.tsx'), 'utf8');
  assert.ok(appSrc.includes('{!isAdFreeTrustRoute(routePath) && ('));
  assert.ok(appSrc.includes('<AdSenseBanner placement="footer" currentPath={routePath} />'));

  // .env.example documents placement slot variables
  const envExample = fs.readFileSync(path.join(ROOT_DIR, '.env.example'), 'utf8');
  for (const key of [
    'VITE_ADSENSE_CLIENT',
    'VITE_ADSENSE_SLOT_FOOTER',
    'VITE_ADSENSE_SLOT_INLINE',
    'VITE_ADSENSE_SLOT_ARTICLE',
    'VITE_ADSENSE_SLOT_SIDEBAR',
  ]) {
    assert.ok(envExample.includes(key), `.env.example must document ${key}`);
  }
});

test('Phase 9.41 (5): Compliant affiliate disclosures appear on all 4 partner comparison pages and global footer', () => {
  const affiliatePages = [
    'src/pages/FlightsPage.tsx',
    'src/pages/TravelInsuranceComparePage.tsx',
    'src/pages/Esim249Page.tsx',
    'src/pages/ForexCardComparePage.tsx',
  ];

  for (const relPath of affiliatePages) {
    const src = fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
    assert.ok(
      src.includes('<AffiliateDisclosureBanner'),
      `${relPath} must render <AffiliateDisclosureBanner />`
    );
  }

  const bannerSrc = fs.readFileSync(
    path.join(ROOT_DIR, 'src', 'components', 'AffiliateDisclosureBanner.tsx'),
    'utf8'
  );
  assert.ok(bannerSrc.includes('Affiliate Disclosure:'));
  assert.ok(bannerSrc.includes('data-affiliate-disclosure="true"'));
  assert.ok(bannerSrc.includes('no extra cost to you'));

  const appSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.tsx'), 'utf8');
  assert.ok(appSrc.includes('data-footer-affiliate-disclosure="true"'));
  assert.ok(appSrc.includes('Affiliate Disclosure:'));
});
