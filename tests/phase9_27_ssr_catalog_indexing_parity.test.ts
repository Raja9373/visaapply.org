import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import renderHandler from '../api/render.js';
import {
  renderRouteSsrPayload,
  injectSsrPayloadIntoHtml,
  POPULAR_DESTINATION_CODES,
  POPULAR_ORIGIN_CODES,
} from '../src/utils/ssrRouteRenderer.js';
import {
  CANONICAL_ACTIVE_COUNTRY_CODES_14,
  CANONICAL_ACTIVE_COUNTRY_PORTALS,
  CANONICAL_ACTIVE_COUNTRY_SET,
  CANONICAL_BILATERAL_ROUTE_OVERRIDES,
  CANONICAL_DRAFT_EDITORIAL_SLUGS,
  CANONICAL_EXPIRED_OR_QUARANTINED_PROGRAM_IDS,
  CANONICAL_VERIFIED_SSR_PROGRAMS,
} from '../src/data/canonicalSsrCatalog.js';
import { UI_TRANSLATIONS_15 } from '../src/i18n/config.js';

const ROOT = process.cwd();
const BASE_HTML = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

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

test('Phase 9.27 (1): /immigration/us (active verified country) → HTTP 200, index, follow', () => {
  const res = invokeRenderApi('/immigration/us');
  assert.equal(res.statusCode, 200);
  assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
  assert.equal(res.headers['x-robots-tag']?.includes('noindex'), false);
  assert.ok(res.body.includes('rel="canonical" href="https://www.visaapply.org/immigration/us"'));
  assert.ok(res.body.includes('data-active-country="true"'));
  assert.ok(res.body.includes('Verified Active Country Record'));
});

test('Phase 9.27 (2): /immigration/ca and all 14 canonical ACTIVE countries → HTTP 200, index, follow', () => {
  assert.equal(CANONICAL_ACTIVE_COUNTRY_CODES_14.length, 14);
  for (const code of CANONICAL_ACTIVE_COUNTRY_CODES_14) {
    const route = `/immigration/${code}`;
    const res = invokeRenderApi(route);
    assert.equal(res.statusCode, 200, `Expected HTTP 200 for active country ${route}`);
    assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
    assert.equal(res.headers['x-robots-tag']?.includes('noindex'), false);
    assert.ok(res.body.includes(`rel="canonical" href="https://www.visaapply.org${route}"`));
    assert.ok(res.body.includes('data-active-country="true"'));
  }
});

test('Phase 9.27 (3): /immigration/br (quarantined country) → noindex, follow, honest quarantined status', () => {
  const res = invokeRenderApi('/immigration/br');
  assert.equal(res.statusCode, 200);
  assert.equal(res.headers['x-robots-tag'], 'noindex, follow');
  assert.ok(res.body.includes('<meta name="robots" content="noindex, follow" />'));
  assert.ok(res.body.includes('data-quarantined-country="true"'));
  assert.ok(res.body.includes('Record Status: QUARANTINED'));
  assert.equal(res.body.includes('Verified Active Country Record'), false);
  assert.equal(res.body.includes('15+ Official Visa &amp; Immigration Pathways'), false);
  assert.equal(res.body.includes('$50 – $475 USD'), false);
  assert.equal(/hreflang=/i.test(res.body), false);
});

test('Phase 9.27 (4): /immigration/af and all 228 quarantined countries in data/countries/ → noindex, follow', () => {
  const afRes = invokeRenderApi('/immigration/af');
  assert.equal(afRes.statusCode, 200);
  assert.equal(afRes.headers['x-robots-tag'], 'noindex, follow');
  assert.ok(afRes.body.includes('<meta name="robots" content="noindex, follow" />'));
  assert.ok(afRes.body.includes('data-quarantined-country="true"'));

  const countriesDir = path.join(ROOT, 'data/countries');
  const countryFiles = fs.readdirSync(countriesDir).filter((f) => f.endsWith('.json'));
  let quarantinedChecked = 0;
  for (const cf of countryFiles) {
    const rec = JSON.parse(fs.readFileSync(path.join(countriesDir, cf), 'utf8'));
    if (rec.recordStatus === 'QUARANTINED') {
      quarantinedChecked++;
      const payload = renderRouteSsrPayload(`/immigration/${rec.slug}`);
      assert.equal(payload.robots, 'noindex, follow', `Quarantined country ${rec.slug} must emit noindex, follow`);
      assert.ok(payload.ssrBodyHtml.includes('data-quarantined-country="true"'));
    }
  }
  assert.equal(quarantinedChecked, 228);
});

test('Phase 9.27 (5): /immigration/aq and all 7 uninhabited territories → noindex, follow, honest uninhabited territory status', () => {
  for (const code of ['aq', 'bv', 'gs', 'hm', 'io', 'tf', 'um']) {
    const route = `/immigration/${code}`;
    const res = invokeRenderApi(route);
    assert.equal(res.statusCode, 200);
    assert.equal(res.headers['x-robots-tag'], 'noindex, follow', `Expected noindex, follow on uninhabited ${route}`);
    assert.ok(res.body.includes('<meta name="robots" content="noindex, follow" />'));
    assert.ok(res.body.includes('data-uninhabited-territory="true"'));
    assert.ok(res.body.includes('Record Status: UNINHABITED_TERRITORY'));
    assert.equal(res.body.includes('Verified Active Country Record'), false);
    assert.equal(res.body.includes('15+ Official Visa &amp; Immigration Pathways'), false);
  }
});

test('Phase 9.27 (6): /visa/us/us-h1b-specialty (verified program) → HTTP 200, index, follow', () => {
  const res = invokeRenderApi('/visa/us/us-h1b-specialty');
  assert.equal(res.statusCode, 200);
  assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
  assert.equal(res.headers['x-robots-tag']?.includes('noindex'), false);
  assert.ok(res.body.includes('H-1B Specialty Occupation Worker Visa'));
  assert.ok(res.body.includes('https://www.uscis.gov/working-in-the-united-states/h-1b-specialty-occupations'));
});

test('Phase 9.27 (7): /visa/pt/pt-golden-visa-expired-realestate (expired program) → HTTP 404, noindex, nofollow', () => {
  assert.equal(CANONICAL_EXPIRED_OR_QUARANTINED_PROGRAM_IDS.has('pt-golden-visa-expired-realestate'), true);
  const res = invokeRenderApi('/visa/pt/pt-golden-visa-expired-realestate');
  assert.equal(res.statusCode, 404);
  assert.equal(res.headers['x-robots-tag'], 'noindex, nofollow');
  assert.ok(res.body.includes('<meta name="robots" content="noindex, nofollow" />'));
  assert.equal(/<link\s+rel="canonical"/i.test(res.body), false);
  assert.equal(res.body.includes('Verification Status: AVAILABLE_VERIFIED'), false);
});

test('Phase 9.27 (8): /visa/us/fake-nonexistent-visa-999 (unknown program) → HTTP 404, noindex, nofollow', () => {
  for (const invalidVisaRoute of [
    '/visa/us/fake-nonexistent-visa-999',
    '/visa/br/br-fake-pathway',
    '/visa/aq/aq-research-permit',
    '/visa/pt/nonexistent-portugal-visa',
  ]) {
    const res = invokeRenderApi(invalidVisaRoute);
    assert.equal(res.statusCode, 404, `Expected HTTP 404 for ${invalidVisaRoute}`);
    assert.equal(res.headers['x-robots-tag'], 'noindex, nofollow');
    assert.ok(res.body.includes('<meta name="robots" content="noindex, nofollow" />'));
    assert.equal(/<link\s+rel="canonical"/i.test(res.body), false);
  }
});

test('Phase 9.27 (9): /in-to-ca-tourist (published editorial) → HTTP 200, index, follow', () => {
  const res = invokeRenderApi('/in-to-ca-tourist');
  assert.equal(res.statusCode, 200);
  assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
  assert.equal(res.headers['x-robots-tag']?.includes('noindex'), false);
  assert.ok(res.body.includes('data-published-editorial="true"'));
  assert.ok(res.body.includes('Published Editorial Guide • Verified Sovereign References'));
  assert.ok(res.body.includes('rel="canonical" href="https://www.visaapply.org/in-to-ca-tourist"'));
});

test('Phase 9.27 (10): /us-to-uk-tourist (published editorial) → HTTP 200, index, follow', () => {
  const res = invokeRenderApi('/us-to-uk-tourist');
  assert.equal(res.statusCode, 200);
  assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
  assert.equal(res.headers['x-robots-tag']?.includes('noindex'), false);
  assert.ok(res.body.includes('data-published-editorial="true"'));
  assert.ok(res.body.includes('Published Editorial Guide • Verified Sovereign References'));
  assert.ok(res.body.includes('rel="canonical" href="https://www.visaapply.org/us-to-uk-tourist"'));
});

test('Phase 9.27 (11): /ga-to-fj-student and /ga-to-fj-work (draft editorial) → HTTP 404, noindex, nofollow', () => {
  for (const draftSlug of ['ga-to-fj-student', 'ga-to-fj-work']) {
    assert.equal(CANONICAL_DRAFT_EDITORIAL_SLUGS.has(draftSlug), true);
    for (const draftPath of [`/${draftSlug}`, `/blog/${draftSlug}`, `/blogs/${draftSlug}`]) {
      const res = invokeRenderApi(draftPath);
      assert.equal(res.statusCode, 404, `Draft editorial ${draftPath} must return HTTP 404`);
      assert.equal(res.headers['x-robots-tag'], 'noindex, nofollow');
      assert.ok(res.body.includes('<meta name="robots" content="noindex, nofollow" />'));
      assert.equal(res.body.includes('Verified Official Guide'), false);
      assert.equal(/<link\s+rel="canonical"/i.test(res.body), false);
    }
  }
});

test('Phase 9.27 (12): /jp-to-ae-business (draft editorial) → HTTP 404, noindex, nofollow', () => {
  assert.equal(CANONICAL_DRAFT_EDITORIAL_SLUGS.has('jp-to-ae-business'), true);
  for (const draftPath of ['/jp-to-ae-business', '/blog/jp-to-ae-business', '/blogs/jp-to-ae-business']) {
    const res = invokeRenderApi(draftPath);
    assert.equal(res.statusCode, 404, `Draft editorial ${draftPath} must return HTTP 404`);
    assert.equal(res.headers['x-robots-tag'], 'noindex, nofollow');
    assert.ok(res.body.includes('<meta name="robots" content="noindex, nofollow" />'));
    assert.equal(res.body.includes('Verified Official Guide'), false);
    assert.equal(/<link\s+rel="canonical"/i.test(res.body), false);
  }
});

test('Phase 9.27 (13): Strictly 3 canonical verified bilateral overrides (us-to-ae, us-to-in, ae-to-us) → HTTP 200, index, follow', () => {
  const overrideKeys = Object.keys(CANONICAL_BILATERAL_ROUTE_OVERRIDES).sort();
  assert.deepEqual(overrideKeys, ['ae-to-us', 'us-to-ae', 'us-to-in']);

  for (const verifiedCorridor of ['/us-to-ae', '/us-to-in', '/ae-to-us']) {
    const res = invokeRenderApi(verifiedCorridor);
    assert.equal(res.statusCode, 200, `Expected HTTP 200 for verified bilateral override ${verifiedCorridor}`);
    assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
    assert.equal(res.headers['x-robots-tag']?.includes('noindex'), false);
    assert.ok(res.body.includes('data-verified-route="true"'));
  }
});

test('Phase 9.27 (14): /in-to-us, /in-to-ca, /us-to-gb, /ga-to-fj and unverified bilateral routes → noindex, follow, no Verified Official Guide claim', () => {
  for (const unverifiedCorridor of [
    '/in-to-us',
    '/in-to-ca',
    '/us-to-gb',
    '/ga-to-fj',
    '/br-to-jp',
    '/af-to-us',
    '/ga-to-fj-tourist',
    '/br-to-jp-work',
  ]) {
    const res = invokeRenderApi(unverifiedCorridor);
    assert.equal(res.statusCode, 200);
    assert.equal(res.headers['x-robots-tag'], 'noindex, follow', `Expected noindex, follow on ${unverifiedCorridor}`);
    assert.ok(res.body.includes('<meta name="robots" content="noindex, follow" />'));
    assert.equal(res.body.includes('Verified Official Guide'), false);
    assert.ok(res.body.includes('data-verified-route="false"'));
    assert.ok(res.body.includes('Corridor Overview • Awaiting Bilateral Verification'));
  }
});

test('Phase 9.27 (15): /hi and /de localized homepages → localized <title> and <meta name="description">, correct <html lang>', () => {
  const enPayload = renderRouteSsrPayload('/');
  for (const lang of ['hi', 'de'] as const) {
    const res = invokeRenderApi(`/${lang}`);
    assert.equal(res.statusCode, 200);
    assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
    assert.ok(res.body.includes(`<html lang="${lang}" dir="ltr">`));
    assert.ok(res.body.includes(`rel="canonical" href="https://www.visaapply.org/${lang}"`));

    const payload = renderRouteSsrPayload(`/${lang}`);
    const t = UI_TRANSLATIONS_15[lang];
    assert.notEqual(payload.title, enPayload.title, `/${lang} title must be localized`);
    assert.notEqual(payload.description, enPayload.description, `/${lang} description must be localized`);
    assert.ok(payload.title.includes(t.heroTitle), `/${lang} title must include localized heroTitle`);
    assert.ok(payload.description.includes(t.heroSubtitle), `/${lang} description must include localized heroSubtitle`);
    assert.equal((res.body.match(/hreflang="/g) || []).length, 16, `/${lang} must emit 15 languages + x-default hreflang`);
  }
});

test('Phase 9.27 (16): /ar Arabic homepage → localized <title> and <meta name="description">, <html lang="ar" dir="rtl">', () => {
  const enPayload = renderRouteSsrPayload('/');
  const arRes = invokeRenderApi('/ar');
  assert.equal(arRes.statusCode, 200);
  assert.ok(arRes.body.includes('<html lang="ar" dir="rtl">'));
  assert.ok(arRes.body.includes('rel="canonical" href="https://www.visaapply.org/ar"'));
  const arPayload = renderRouteSsrPayload('/ar');
  assert.notEqual(arPayload.title, enPayload.title);
  assert.notEqual(arPayload.description, enPayload.description);
  assert.ok(arPayload.title.includes(UI_TRANSLATIONS_15.ar.heroTitle));
  assert.ok(arPayload.description.includes(UI_TRANSLATIONS_15.ar.heroSubtitle));
  assert.equal((arRes.body.match(/hreflang="/g) || []).length, 16);
});

test('Phase 9.27 (17 / P1-1): SSR internal directory links never point to quarantined, uninhabited, expired, draft, or unverified pages', () => {
  for (const code of POPULAR_DESTINATION_CODES) {
    assert.equal(
      CANONICAL_ACTIVE_COUNTRY_SET.has(code),
      true,
      `POPULAR_DESTINATION_CODES contains non-ACTIVE country: ${code}`
    );
  }
  for (const code of POPULAR_ORIGIN_CODES) {
    assert.equal(
      CANONICAL_ACTIVE_COUNTRY_SET.has(code),
      true,
      `POPULAR_ORIGIN_CODES contains non-ACTIVE country: ${code}`
    );
  }

  const directoryRoutesToInspect = ['/', '/immigration', '/routes', '/blogs', '/us-to-ae', '/immigration/us'];
  for (const route of directoryRoutesToInspect) {
    const html = injectSsrPayloadIntoHtml(BASE_HTML, renderRouteSsrPayload(route));
    const hrefMatches = [...html.matchAll(/href="(\/[^"?#]+)"/g)].map((m) => m[1]);

    for (const href of hrefMatches) {
      const immMatch = href.match(/^\/immigration\/([a-z]{2})$/i);
      if (immMatch) {
        const iso = immMatch[1].toLowerCase();
        assert.equal(
          CANONICAL_ACTIVE_COUNTRY_SET.has(iso),
          true,
          `SSR HTML on ${route} linked to non-ACTIVE country hub: ${href}`
        );
      }
      assert.equal(href.includes('pt-golden-visa-expired-realestate'), false, `SSR HTML on ${route} linked to expired program`);
      assert.equal(href.includes('ga-to-fj'), false, `SSR HTML on ${route} linked to draft/unverified ga-to-fj`);
      assert.equal(href.includes('jp-to-ae-business'), false, `SSR HTML on ${route} linked to draft jp-to-ae-business`);
      assert.equal(href.includes('/in-to-af'), false, `SSR HTML on ${route} linked to quarantined /in-to-af`);
      assert.equal(href.includes('/in-to-dz'), false, `SSR HTML on ${route} linked to quarantined /in-to-dz`);
    }
  }
});

test('Phase 9.27 (18 / 9.28.2-A): Program indexing parity — strictly 28 canonical programs indexable; legacy quarantined-country & duplicate aliases return 404 + noindex, nofollow', () => {
  const programUrls = Object.keys(CANONICAL_VERIFIED_SSR_PROGRAMS);
  assert.equal(programUrls.length, 28, 'CANONICAL_VERIFIED_SSR_PROGRAMS must contain strictly 28 canonical program URLs');

  // Verify all 28 canonical programs resolve with HTTP 200 and index, follow
  for (const url of programUrls) {
    const res = invokeRenderApi(url);
    assert.equal(res.statusCode, 200, `Expected HTTP 200 for canonical program ${url}`);
    assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
    assert.equal(res.headers['x-robots-tag']?.includes('noindex'), false);
    assert.ok(res.body.includes('Verification Status: AVAILABLE_VERIFIED'));
  }

  // Legacy PRIORITY_1 / PRIORITY_2 programs and duplicate aliases must NOT be indexable (must return 404 + noindex, nofollow)
  for (const legacyOrAliasUrl of [
    '/visa/brazil/vitem-xiv-digital-nomad-visa',
    '/visa/south-africa/critical-skills-work-visa',
    '/visa/switzerland/b-permit-work-residence',
    '/visa/th/th-ltr-wealthy-pensioner',
    '/visa/japan/digital-nomad-visa',
    '/visa/norway/self-employed-visa',
    '/visa/us/us-pr-eb2-niw',
  ]) {
    const res = invokeRenderApi(legacyOrAliasUrl);
    assert.equal(res.statusCode, 404, `Expected HTTP 404 for non-canonical/legacy program ${legacyOrAliasUrl}`);
    assert.equal(res.headers['x-robots-tag'], 'noindex, nofollow');
    assert.ok(res.body.includes('<meta name="robots" content="noindex, nofollow" />'));
    assert.equal(/<link\s+rel="canonical"/i.test(res.body), false);
  }
});

test('Phase 9.27 (19 / 9.28.2-C): Country metadata parity — 14 active portals match canonical categories, program counts sum to 28, official source counts sum to 61', () => {
  const portalCodes = Object.keys(CANONICAL_ACTIVE_COUNTRY_PORTALS).sort();
  assert.equal(portalCodes.length, 14);
  assert.deepEqual(portalCodes, [...CANONICAL_ACTIVE_COUNTRY_CODES_14].sort());

  const indexCountries = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'public/catalog/index-countries.7a9ed9bf96.json'), 'utf8')
  );

  let totalPrograms = 0;
  let totalSources = 0;

  for (const code of portalCodes) {
    const portal = CANONICAL_ACTIVE_COUNTRY_PORTALS[code];
    const countryJson = JSON.parse(
      fs.readFileSync(path.join(ROOT, `data/countries/${code}.json`), 'utf8')
    );
    const catalogEntry = indexCountries.countries.find(
      (c: any) => c.iso.toLowerCase() === code
    );

    assert.ok(catalogEntry, `Missing ${code} in index-countries`);
    assert.equal(catalogEntry.status, 'ACTIVE');
    assert.deepEqual(
      portal.availableCategories,
      countryJson.availableImmigrationCategories,
      `Category mismatch for ${code} against data/countries/${code}.json`
    );
    assert.deepEqual(
      portal.availableCategories,
      catalogEntry.categories,
      `Category mismatch for ${code} against index-countries`
    );
    assert.equal(
      portal.verifiedProgramCount,
      catalogEntry.verifiedProgramCount,
      `verifiedProgramCount mismatch for ${code}`
    );
    assert.equal(
      portal.officialSourceCount,
      catalogEntry.officialSourceCount,
      `officialSourceCount mismatch for ${code}`
    );

    totalPrograms += portal.verifiedProgramCount;
    totalSources += portal.officialSourceCount;
  }

  for (const zeroProgCountry of ['in', 'it', 'jp', 'nz', 'sg']) {
    assert.deepEqual(
      CANONICAL_ACTIVE_COUNTRY_PORTALS[zeroProgCountry].availableCategories,
      [],
      `${zeroProgCountry.toUpperCase()} must have empty availableCategories []`
    );
    assert.equal(CANONICAL_ACTIVE_COUNTRY_PORTALS[zeroProgCountry].verifiedProgramCount, 0);
  }

  assert.equal(totalPrograms, 28, 'Verified program counts across 14 active countries must sum to 28');
  assert.equal(totalSources, 61, 'Official source counts across 14 active countries must sum to 61');
});

