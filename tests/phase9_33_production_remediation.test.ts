import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createCronHandler } from '../api/cron';
import { getLiveWeather } from '../src/utils/countryLiveUtils';

const ROOT = process.cwd();
const read = (relPath: string) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');

test('P1-1: Country hub hydration preserves country-specific metadata and never flips active hubs to noindex on default tab', () => {
  const appSrc = read('src/App.tsx');
  const detailSrc = read('src/pages/CountryImmigrationDetailPage.tsx');

  // App.tsx must handle immigrationDetailMatch in generateMetadata for active, uninhabited, and quarantined countries
  assert.ok(
    appSrc.includes('else if (immigrationDetailMatch)'),
    'App.tsx generateMetadata must explicitly handle /immigration/:code routes'
  );
  assert.ok(
    appSrc.includes('Immigration & Visa Pathways (2026 Official Portal Guide) – VisaApply.org'),
    'App.tsx must match SSR country hub title format for active countries'
  );
  assert.ok(
    appSrc.includes('Uninhabited Territory Status | VisaApply.org'),
    'App.tsx must preserve uninhabited territory metadata and noindex, follow'
  );
  assert.ok(
    appSrc.includes('Immigration – Verification Pending | VisaApply.org'),
    'App.tsx must preserve quarantined country metadata and noindex, follow'
  );

  // CountryImmigrationDetailPage.tsx must gate noindex strictly on country verification status, not active tab
  assert.equal(
    detailSrc.includes('!hasVerifiedInCategory'),
    false,
    'CountryImmigrationDetailPage must not flip active hubs to noindex because of default category tab'
  );
  assert.ok(
    detailSrc.includes('isCanonicalActiveCountry') && detailSrc.includes('CANONICAL_ACTIVE_COUNTRY_SET'),
    'CountryImmigrationDetailPage must check canonical active country membership'
  );
  assert.equal(
    detailSrc.includes("existingMeta.setAttribute('content', 'index, follow');\n      }"),
    false,
    'CountryImmigrationDetailPage must not blindly reset robots meta to index, follow on unmount'
  );
});

test('P1-2: Live weather uses CSP-allowed Open-Meteo API instead of blocked wttr.in and handles success/failure honestly', async () => {
  const weatherSrc = read('src/utils/countryLiveUtils.ts');
  const vercelJson = JSON.parse(read('vercel.json'));
  const globalHeaders = vercelJson.headers.find((h: any) => h.source === '/(.*)')?.headers || [];
  const cspHeader = globalHeaders.find((h: any) => h.key === 'Content-Security-Policy')?.value || '';

  assert.equal(weatherSrc.includes('wttr.in'), false, 'wttr.in must be completely removed');
  assert.ok(weatherSrc.includes('https://api.open-meteo.com/v1/forecast'), 'Open-Meteo forecast URL must be used');
  assert.ok(cspHeader.includes('https://api.open-meteo.com'), 'Open-Meteo must be permitted by existing CSP connect-src');

  const origFetch = globalThis.fetch;
  try {
    // 1. Live Open-Meteo success
    globalThis.fetch = (async () =>
      ({
        ok: true,
        status: 200,
        json: async () => ({ current: { temperature_2m: 24.6, weather_code: 0 } }),
      }) as any) as typeof fetch;

    const okResult = await getLiveWeather(12.34, 56.78);
    assert.equal(okResult.isLive, true);
    assert.equal(okResult.temp, '25°C');
    assert.equal(okResult.desc, 'Clear sky');

    // 2. Network failure -> honest Unavailable (no fake temperature)
    globalThis.fetch = (async () => {
      throw new Error('offline');
    }) as typeof fetch;

    const failResult = await getLiveWeather(88.11, 22.33);
    assert.equal(failResult.isLive, false);
    assert.equal(failResult.temp, 'Unavailable');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('P1-3: EmbassySlotAlertPage and autoLanguage avoid 404 Express-only API fetches in static mode and keep copy honest', () => {
  const slotSrc = read('src/pages/EmbassySlotAlertPage.tsx');
  const autoLangSrc = read('src/utils/autoLanguage.ts');

  assert.equal(slotSrc.includes("fetch('/api/geo')"), false, 'EmbassySlotAlertPage must not fire 404 /api/geo calls');
  assert.ok(slotSrc.includes('isStaticCatalogEnabled'), 'EmbassySlotAlertPage must detect static catalog mode');
  assert.equal(
    slotSrc.includes('checks appointment slots every 30 minutes 24/7'),
    false,
    'EmbassySlotAlertPage must not promise 24/7 automated slot polling when backend is unavailable'
  );
  assert.ok(slotSrc.includes('htmlFor="slot-from-country"'), 'EmbassySlotAlertPage labels must bind to controls');
  assert.ok(autoLangSrc.includes('isLocalExpressHost'), 'autoLanguage must guard /api/geo fallback to local Express hosts');
});

test('P1-4: /api/cron/immigration-sync is routed to api/cron with fail-closed auth and honest 501 status in stateless mode', async () => {
  const vercelJson = JSON.parse(read('vercel.json'));
  const cronRewrite = (vercelJson.rewrites || []).find(
    (r: any) => r.source === '/api/cron/immigration-sync'
  );
  assert.ok(cronRewrite, 'vercel.json must rewrite /api/cron/immigration-sync');
  assert.equal(cronRewrite.destination, '/api/cron?job=immigration-sync');

  const handler = createCronHandler();
  const makeRes = () => {
    let statusCode = 200;
    let body: any = null;
    const headers: Record<string, string> = {};
    const res: any = {
      status(code: number) {
        statusCode = code;
        return res;
      },
      setHeader(k: string, v: string) {
        headers[k.toLowerCase()] = v;
        return res;
      },
      json(obj: any) {
        body = obj;
        return res;
      },
      end() {
        return res;
      },
      _out: () => ({ statusCode, body, headers }),
    };
    return res;
  };

  const prevSecret = process.env.CRON_SECRET;
  try {
    // 1. Missing CRON_SECRET -> 503 fail-closed
    delete process.env.CRON_SECRET;
    const rMissing = makeRes();
    await handler(
      { method: 'GET', url: '/api/cron?job=immigration-sync', query: { job: 'immigration-sync' }, headers: {} } as any,
      rMissing
    );
    assert.equal(rMissing._out().statusCode, 503);

    // 2. Unauthenticated -> 401 fail-closed
    process.env.CRON_SECRET = 'phase933-test-secret-value';
    const rUnauth = makeRes();
    await handler(
      { method: 'GET', url: '/api/cron?job=immigration-sync', query: { job: 'immigration-sync' }, headers: {} } as any,
      rUnauth
    );
    assert.equal(rUnauth._out().statusCode, 401);

    // 3. Authenticated -> honest 501 PERSISTENT_BACKEND_REQUIRED (never fakes sync success)
    const rAuth = makeRes();
    await handler(
      {
        method: 'GET',
        url: '/api/cron?job=immigration-sync',
        query: { job: 'immigration-sync' },
        headers: { authorization: 'Bearer phase933-test-secret-value' },
      } as any,
      rAuth
    );
    assert.equal(rAuth._out().statusCode, 501);
    assert.equal(rAuth._out().body?.success, false);
    assert.equal(rAuth._out().body?.status, 'PERSISTENT_BACKEND_REQUIRED');
  } finally {
    if (prevSecret === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = prevSecret;
  }
});

test('P1-5: EligibilityCheckerPage binds all 7 form labels and eliminates slate-400 contrast violation', () => {
  const src = read('src/pages/tools/EligibilityCheckerPage.tsx');
  const expectedIds = [
    'elig-destination',
    'elig-visa-category',
    'elig-applicant-age',
    'elig-annual-income',
    'elig-sponsor',
    'elig-prior-refusal',
    'elig-employment-status',
  ];

  for (const id of expectedIds) {
    assert.ok(src.includes(`htmlFor="${id}"`), `Missing label htmlFor="${id}"`);
    assert.ok(src.includes(`id="${id}"`), `Missing control id="${id}"`);
  }
  assert.equal(src.includes('text-slate-400'), false, 'Low-contrast text-slate-400 must be replaced');
  assert.ok(src.includes('aria-live="polite"'), 'Statutory Outcome region must expose aria-live="polite"');
});

test('P2-A through P2-F & P3: FAQPage parity, English bare URLs, single H1, emrldco removal, heading order, and UX polish', () => {
  const appSrc = read('src/App.tsx');
  const blogSrc = read('src/components/BlogArticleView.tsx');
  const indexHtml = read('index.html');
  const toolsStripSrc = read('src/components/TopFreeToolsStrip.tsx');
  const coverLetterSrc = read('src/pages/CoverLetterGeneratorPage.tsx');

  // P2-A: FAQPage schema preserved in App.tsx for verified editorial guides & verified bilateral routes
  assert.ok(appSrc.includes('"@type": "FAQPage"'), 'App.tsx must emit FAQPage JSON-LD on verified editorial/bilateral routes');

  // P2-B: Bare English URLs are never mutated by IP geolocation
  assert.ok(
    appSrc.includes("setUiLang(urlLang || 'en')"),
    'App.tsx must keep bare English URLs on en instead of auto-switching via IP geolocation'
  );

  // P2-C: Single H1 in BlogArticleView
  assert.ok(
    blogSrc.includes('normalizeArticleBodyHeadings'),
    'BlogArticleView must strip/demote Markdown H1 tags so only one H1 exists per page'
  );
  assert.equal(
    blogSrc.includes('text-slate-500 block font-medium'),
    false,
    'BlogArticleView metadata labels must use accessible slate-600 contrast on slate-50'
  );

  // P2-E: Broken emrldco.com script removed from index.html while AdSense preview gating remains
  assert.equal(indexHtml.includes('emrldco.com/NTk2NjI2.js'), false, 'Broken emrldco.com script must be removed from index.html');
  assert.ok(indexHtml.includes('isPreviewOrLocalHost'), 'AdSense preview/local/iframe gating must be preserved');

  // P2-F: Heading hierarchy fixes
  assert.ok(toolsStripSrc.includes('<h2 className='), 'TopFreeToolsStrip must render h2 to prevent h1->h3 skip on /');
  assert.equal(appSrc.includes('<h4 className="text-white font-semibold mb-3 text-sm tracking-wide">'), false, 'Footer headings must not skip from h2 to h4');

  // P3: Cover letter inline validation, desktop header target size, mobile table cue
  assert.ok(coverLetterSrc.includes('role="alert"'), 'CoverLetterGeneratorPage must show accessible inline validation alerts');
  assert.ok(coverLetterSrc.includes('noValidate'), 'CoverLetterGeneratorPage form must run inline React validation');
  assert.ok(appSrc.includes('min-h-[32px]'), 'Desktop header nav buttons must have >=32px height');
  assert.ok(appSrc.includes('Swipe horizontally to view all columns'), 'Wide comparison table must show mobile horizontal-scroll cue');
});
