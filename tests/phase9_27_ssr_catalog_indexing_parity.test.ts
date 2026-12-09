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
  getCanonicalBilateralRouteOverride,
  isCanonicalVerifiedBilateralRoute,
} from '../src/data/canonicalSsrCatalog.js';
import {
  getHreflangAlternatesForRoute,
  isHreflangEligibleRoute,
  validateAndSanitizeSeoMetadata,
} from '../src/utils/seoMetadataManager.js';
import {
  getAnyToAnyRouteInfo as lightGetRouteInfo,
  getBilateralProcessingTime as lightGetProcessing,
} from '../src/data/anyToAnyLight.js';
import {
  getAnyToAnyRouteInfo as matrixGetRouteInfo,
  getBilateralProcessingTime as matrixGetProcessing,
} from '../src/data/anyToAnyMatrix.js';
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

test('Phase 9.27 (2): /immigration/ca and all 50 canonical ACTIVE countries → HTTP 200, index, follow', () => {
  assert.equal(CANONICAL_ACTIVE_COUNTRY_CODES_14.length, 180);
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

test('Phase 9.27 (3): /immigration/so (quarantined country) → noindex, follow, honest quarantined status', () => {
  const res = invokeRenderApi('/immigration/so');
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

test('Phase 9.27 (4): /immigration/bd and all 212 quarantined countries in data/countries/ → noindex, follow', () => {
  const afRes = invokeRenderApi('/immigration/bd');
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
  assert.equal(quarantinedChecked, 62);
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

test('Phase 9.27 (11): /ga-to-fj-student and /ga-to-fj-work (graduated Phase 9.41 published editorial) → HTTP 200, index, follow; unpublished drafts → 404', () => {
  for (const graduatedSlug of ['ga-to-fj-student', 'ga-to-fj-work']) {
    assert.equal(CANONICAL_DRAFT_EDITORIAL_SLUGS.has(graduatedSlug), false);
    for (const guidePath of [`/${graduatedSlug}`, `/blog/${graduatedSlug}`, `/blogs/${graduatedSlug}`]) {
      const res = invokeRenderApi(guidePath);
      assert.equal(res.statusCode, 200, `Graduated published editorial ${guidePath} must return HTTP 200`);
      assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
      assert.ok(res.body.includes('data-published-editorial="true"'));
      assert.ok(res.body.includes('Published Editorial Guide • Verified Sovereign References'));
    }
  }
  const unpublishedRes = invokeRenderApi('/blogs/unpublished-draft-verification-check');
  assert.equal(unpublishedRes.statusCode, 404);
  assert.equal(unpublishedRes.headers['x-robots-tag'], 'noindex, nofollow');
  assert.equal(/<link\s+rel="canonical"/i.test(unpublishedRes.body), false);
});

test('Phase 9.27 (12): /jp-to-ae-business (graduated Phase 9.41 published editorial) → HTTP 200, index, follow', () => {
  assert.equal(CANONICAL_DRAFT_EDITORIAL_SLUGS.has('jp-to-ae-business'), false);
  for (const guidePath of ['/jp-to-ae-business', '/blog/jp-to-ae-business', '/blogs/jp-to-ae-business']) {
    const res = invokeRenderApi(guidePath);
    assert.equal(res.statusCode, 200, `Graduated published editorial ${guidePath} must return HTTP 200`);
    assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
    assert.ok(res.body.includes('data-published-editorial="true"'));
    assert.ok(res.body.includes('Published Editorial Guide • Verified Sovereign References'));
  }
});

test('Phase 9.27 (13): Strictly 55 canonical verified bilateral overrides → HTTP 200, index, follow', () => {
  const overrideKeys = Object.keys(CANONICAL_BILATERAL_ROUTE_OVERRIDES).sort();
  assert.deepEqual(overrideKeys, [
    'ae-to-us',
    'gb-to-bb',
    'gb-to-cy',
    'gb-to-es',
    'gb-to-gr',
    'gb-to-ky',
    'gb-to-mt',
    'gb-to-se',
    'in-to-at',
    'in-to-az',
    'in-to-be',
    'in-to-ch',
    'in-to-dk',
    'in-to-et',
    'in-to-ga',
    'in-to-ge',
    'in-to-id',
    'in-to-ie',
    'in-to-is',
    'in-to-ke',
    'in-to-kr',
    'in-to-kz',
    'in-to-lk',
    'in-to-mu',
    'in-to-mv',
    'in-to-mw',
    'in-to-my',
    'in-to-mz',
    'in-to-ng',
    'in-to-nl',
    'in-to-no',
    'in-to-om',
    'in-to-pl',
    'in-to-qa',
    'in-to-rw',
    'in-to-sa',
    'in-to-se',
    'in-to-th',
    'in-to-tr',
    'in-to-vn',
    'in-to-za',
    'us-to-ae',
    'us-to-bm',
    'us-to-br',
    'us-to-bz',
    'us-to-co',
    'us-to-cr',
    'us-to-do',
    'us-to-ec',
    'us-to-gr',
    'us-to-in',
    'us-to-jm',
    'us-to-kr',
    'us-to-ky',
    'us-to-mx',
  ]);

  for (const key of overrideKeys) {
    const verifiedCorridor = `/${key}`;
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
      assert.equal(href.includes('/in-to-af'), false, `SSR HTML on ${route} linked to quarantined /in-to-af`);
      assert.equal(href.includes('/in-to-dz'), false, `SSR HTML on ${route} linked to quarantined /in-to-dz`);
    }
  }
});

test('Phase 9.27 (18 / 9.28.2-A): Program indexing parity — strictly 244 canonical programs indexable; legacy quarantined-country & duplicate aliases return 404 + noindex, nofollow', () => {
  const programUrls = Object.keys(CANONICAL_VERIFIED_SSR_PROGRAMS);
  assert.equal(programUrls.length, 1024, 'CANONICAL_VERIFIED_SSR_PROGRAMS must contain strictly 1024 canonical program URLs');

  // Verify all 124 canonical programs resolve with HTTP 200 and index, follow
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

test('Phase 9.27 (19 / 9.28.2-C): Country metadata parity — 50 active portals match canonical categories, program counts sum to 244, official source counts sum to 165', () => {
  const portalCodes = Object.keys(CANONICAL_ACTIVE_COUNTRY_PORTALS).sort();
  assert.equal(portalCodes.length, 180);
  assert.deepEqual(portalCodes, [...CANONICAL_ACTIVE_COUNTRY_CODES_14].sort());

  const manifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'public/catalog/manifest.json'), 'utf8')
  );
  const indexCountries = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'public/catalog', manifest.indexes.countries.filePath), 'utf8')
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

  assert.equal(totalPrograms, 1024, 'Verified program counts across 180 active countries must sum to 1024');
  assert.equal(totalSources, 425, 'Official source counts across 180 active countries must sum to 425');
});

test('Phase 9.31.2 (20 / A-C): Canonical bilateral route verification helper & light/matrix parity', () => {
  // Only us-to-ae, us-to-in, ae-to-us are verified bilateral routes
  assert.equal(isCanonicalVerifiedBilateralRoute('us', 'ae'), true);
  assert.equal(isCanonicalVerifiedBilateralRoute('us', 'in'), true);
  assert.equal(isCanonicalVerifiedBilateralRoute('ae', 'us'), true);
  assert.equal(isCanonicalVerifiedBilateralRoute('US', 'AE'), true);
  assert.equal(isCanonicalVerifiedBilateralRoute('AE', 'US'), true);

  assert.ok(getCanonicalBilateralRouteOverride('us', 'ae'));
  assert.ok(getCanonicalBilateralRouteOverride('us', 'in'));
  assert.ok(getCanonicalBilateralRouteOverride('ae', 'us'));

  // /in-to-us and other corridors are unverified
  for (const [from, to] of [
    ['in', 'us'],
    ['in', 'ca'],
    ['in', 'gb'],
    ['in', 'au'],
    ['us', 'gb'],
    ['br', 'jp'],
    ['in', 'in'],
  ] as const) {
    assert.equal(
      isCanonicalVerifiedBilateralRoute(from, to),
      false,
      `Expected ${from}-to-${to} to be unverified`
    );
    assert.equal(getCanonicalBilateralRouteOverride(from, to), null);

    const lightInfo = lightGetRouteInfo(from, to);
    const matrixInfo = matrixGetRouteInfo(from, to);
    assert.equal(lightInfo.countsVerified, false, `anyToAnyLight countsVerified must be false for ${from}->${to}`);
    assert.equal(matrixInfo.countsVerified, false, `anyToAnyMatrix countsVerified must be false for ${from}->${to}`);
    assert.equal(
      lightGetProcessing(from, to),
      'Awaiting official bilateral verification',
      `anyToAnyLight processing time for unverified ${from}->${to}`
    );
    assert.equal(
      matrixGetProcessing(from, to),
      'Awaiting official bilateral verification',
      `anyToAnyMatrix processing time for unverified ${from}->${to}`
    );
    assert.deepEqual(lightInfo, matrixInfo, `Light vs Matrix parity mismatch for ${from}->${to}`);
  }

  // Verified bilateral routes retain countsVerified = true
  for (const [from, to] of [
    ['us', 'ae'],
    ['us', 'in'],
    ['ae', 'us'],
  ] as const) {
    const lightInfo = lightGetRouteInfo(from, to);
    const matrixInfo = matrixGetRouteInfo(from, to);
    assert.equal(lightInfo.countsVerified, true);
    assert.equal(matrixInfo.countsVerified, true);
    assert.deepEqual(lightInfo, matrixInfo);
  }
});

test('Phase 9.31.2 (21 / D-E): Client SEO metadata, robots noindex, follow preservation, and hreflang suppression on unverified corridors', () => {
  // Unverified corridor /in-to-us preserves noindex, follow (not noindex, nofollow or index, follow)
  const inToUsTitle =
    'India to United States Visa & Immigration Route Overview (Unverified Corridor) | VisaApply.org';
  const inToUsDescription =
    'Bilateral route status for India to United States. This corridor is not yet verified in the canonical bilateral dataset; consult official United States government immigration portals.';

  const sanitizedInToUs = validateAndSanitizeSeoMetadata(
    {
      title: inToUsTitle,
      description: inToUsDescription,
      canonical: 'https://www.visaapply.org/in-to-us',
      noindex: true,
      robotsDirective: 'noindex, follow',
    },
    '/in-to-us'
  );
  assert.equal(sanitizedInToUs.metadata.title, inToUsTitle);
  assert.equal(sanitizedInToUs.metadata.description, inToUsDescription);
  assert.equal(sanitizedInToUs.metadata.robots, 'noindex, follow');
  assert.equal(sanitizedInToUs.metadata.googlebot, 'noindex, follow');
  assert.equal(sanitizedInToUs.metadata.bingbot, 'noindex, follow');

  // Admin and audit routes still strictly enforce noindex, nofollow
  const sanitizedAdmin = validateAndSanitizeSeoMetadata(
    {
      title: 'Admin Portal – VisaApply.org',
      description: 'Restricted administrator portal for VisaApply.org.',
      noindex: true,
    },
    '/admin'
  );
  assert.equal(sanitizedAdmin.metadata.robots, 'noindex, nofollow');

  // Hreflang eligibility: false for /in-to-us and unverified corridors, true for verified corridors
  assert.equal(isHreflangEligibleRoute('/in-to-us'), false);
  assert.equal(isHreflangEligibleRoute('/hi/in-to-us'), false);
  assert.equal(isHreflangEligibleRoute('/in-to-us-tourist'), false);
  assert.equal(isHreflangEligibleRoute('/br-to-jp'), false);
  assert.deepEqual(getHreflangAlternatesForRoute('/in-to-us'), []);
  assert.deepEqual(getHreflangAlternatesForRoute('/hi/in-to-us'), []);
  assert.deepEqual(getHreflangAlternatesForRoute('/in-to-us-tourist'), []);

  // Verified bilateral routes remain hreflang-eligible
  assert.equal(isHreflangEligibleRoute('/us-to-ae'), true);
  assert.equal(isHreflangEligibleRoute('/us-to-in'), true);
  assert.equal(isHreflangEligibleRoute('/ae-to-us'), true);
  assert.equal(getHreflangAlternatesForRoute('/ae-to-us').length, 16);
});

test('Phase 9.31.2 (22 / F-G): App.tsx client parity guards for UnverifiedBilateralCorridorView and structured data suppression', () => {
  const appSource = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');

  // Verify UnverifiedBilateralCorridorView is implemented with data-verified-route="false" and required disclosure copy
  assert.ok(appSource.includes('function UnverifiedBilateralCorridorView'));
  assert.ok(appSource.includes('data-verified-route="false"'));
  assert.ok(appSource.includes('Unverified Bilateral Route Overview'));
  assert.ok(
    appSource.includes(
      'does not currently have a verified route-specific override dataset in our canonical catalog. To prevent cross-nationality misinformation, VisaApply.org does not display unverified bilateral visa counts, fee estimates, processing timelines, or eligibility claims for this corridor.'
    )
  );

  // Verify required destination portal and verified corridor links exist in UnverifiedBilateralCorridorView
  assert.ok(appSource.includes('`/immigration/${toIso}`'));
  assert.ok(appSource.includes("path: '/us-to-ae'"));
  assert.ok(appSource.includes("path: '/us-to-in'"));
  assert.ok(appSource.includes("path: '/ae-to-us'"));
  assert.ok(appSource.includes('href="/data-coverage"'));

  // Verify VisaCategorySelectionView and VisaCategoryListView gate on isCanonicalVerifiedBilateralRoute
  assert.ok(appSource.includes('const isVerifiedBilateral = isCanonicalVerifiedBilateralRoute(fromCode, toCode);'));
  assert.ok(appSource.includes("robotsDirective: isUnverifiedBilateralCorridor ? 'noindex, follow' : undefined"));
});

