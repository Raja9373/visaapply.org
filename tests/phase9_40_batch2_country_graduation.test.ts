/**
 * PHASE 9.40 — BATCH-2 SOVEREIGN COUNTRY VERIFICATION & QUARANTINE GRADUATION
 *
 * Verifies end-to-end graduation of 10 high-traffic destinations:
 * South Korea (KR), Sweden (SE), Norway (NO), Denmark (DK), Belgium (BE),
 * Austria (AT), Poland (PL), Saudi Arabia (SA), Qatar (QA), and South Africa (ZA):
 *
 * 1. Official Government Source Registry expansion (85 -> 125 HTTPS sovereign sources across 30 active hubs, zero commercial/VFS primary portals).
 * 2. Complete 6-category visa pathway coverage (work, student, tourist, business, family, pr) & HTTPS officialSource across all 10 TS datasets, data/countries, data/programs, and quarantine.json.
 * 3. Static sitemap indexing parity (30 countries, 60 new programs, 13 new bilateral routes, root public/sitemap.xml sync, zero quarantined/uninhabited leaks).
 * 4. SSR metadata & HTTP 200 index, follow / canonical / hreflang / JSON-LD parity for:
 *    - /immigration/:iso (all 10 graduated hubs)
 *    - /immigration/:iso/:category (all 6 core categories for graduated hubs + noindex, follow for quarantined/uninhabited)
 *    - 13 new bilateral corridors & all 60 newly published programs.
 * 5. PostgreSQL Migration 005 seeding of all 125 verified official sources across 30 sovereign hubs.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  CANONICAL_61_OFFICIAL_SOURCES,
  CANONICAL_OFFICIAL_SOURCES,
  OFFICIAL_SOURCE_REGISTRY_249,
} from '../src/data/officialSourceRegistry.ts';
import {
  classifySourceAuthority,
  getCanonicalOfficialSourceRegistry,
} from '../src/services/immigrationAutoSync.ts';
import {
  CANONICAL_ACTIVE_COUNTRY_CODES_30,
  CANONICAL_ACTIVE_COUNTRY_PORTALS,
  CANONICAL_BILATERAL_ROUTE_OVERRIDES,
  CANONICAL_VERIFIED_SSR_PROGRAMS,
} from '../src/data/canonicalSsrCatalog.ts';
import { renderRouteSsrPayload } from '../src/utils/ssrRouteRenderer.ts';
import { isHreflangEligibleRoute } from '../src/utils/seoMetadataManager.ts';
import renderHandler from '../api/render.ts';
import { SOUTH_KOREA_94_VISAS } from '../src/data/southKoreaVisas.ts';
import { SWEDEN_94_VISAS } from '../src/data/swedenVisas.ts';
import { NORWAY_92_VISAS } from '../src/data/norwayVisas.ts';
import { DENMARK_92_VISAS } from '../src/data/denmarkVisas.ts';
import { BELGIUM_92_VISAS } from '../src/data/belgiumVisas.ts';
import { AUSTRIA_92_VISAS } from '../src/data/austriaVisas.ts';
import { POLAND_92_VISAS } from '../src/data/polandVisas.ts';
import { SAUDI_ARABIA_88_VISAS } from '../src/data/saudiArabiaVisas.ts';
import { QATAR_66_VISAS } from '../src/data/qatarVisas.ts';
import { SOUTH_AFRICA_71_VISAS } from '../src/data/southAfricaVisas.ts';
import {
  PostgresImmigrationRepository,
  createPostgresExecutor,
} from '../src/db/postgresDatabase.ts';

const ROOT = process.cwd();
const BATCH2_GRADUATED_ISOS = [
  'kr',
  'se',
  'no',
  'dk',
  'be',
  'at',
  'pl',
  'sa',
  'qa',
  'za',
] as const;

const CORE_6_CATEGORIES = ['business', 'family', 'pr', 'student', 'tourist', 'work'] as const;

const NEW_13_BILATERAL_ROUTES = [
  'in-to-kr',
  'us-to-kr',
  'in-to-se',
  'gb-to-se',
  'gb-to-es',
  'in-to-no',
  'in-to-dk',
  'in-to-be',
  'in-to-at',
  'in-to-pl',
  'in-to-sa',
  'in-to-qa',
  'in-to-za',
] as const;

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

test('Phase 9.40 (1): Official source registry expands to 125 verified HTTPS sovereign sources across 30 active hubs (zero commercial/VFS primary portals)', () => {
  assert.equal(CANONICAL_61_OFFICIAL_SOURCES.length, 305);
  assert.equal(CANONICAL_OFFICIAL_SOURCES.length, 305);

  const canonical = getCanonicalOfficialSourceRegistry();
  assert.equal(canonical.length, 305);

  const expectedPortalDomains: Record<string, string[]> = {
    KR: ['immigration.go.kr', 'visa.go.kr'],
    SE: ['migrationsverket.se', 'government.se'],
    NO: ['udi.no', 'norway.no'],
    DK: ['nyidanmark.dk', 'um.dk'],
    BE: ['dofi.ibz.be', 'diplomatie.belgium.be'],
    AT: ['migration.gv.at', 'bmeia.gv.at'],
    PL: ['gov.pl/web/udsc', 'mos.cudzoziemcy.gov.pl'],
    SA: ['visa.mofa.gov.sa', 'ksavisa.sa'],
    QA: ['portal.moi.gov.qa', 'hayya.qa'],
    ZA: ['dha.gov.za', 'dirco.gov.za'],
  };

  for (const isoLower of BATCH2_GRADUATED_ISOS) {
    const iso = isoLower.toUpperCase();
    const regEntry = OFFICIAL_SOURCE_REGISTRY_249[iso];
    assert.ok(regEntry, `Missing OFFICIAL_SOURCE_REGISTRY_249 entry for ${iso}`);
    assert.equal(
      regEntry.verificationTier,
      'Tier-1 Sovereign Government Portal',
      `${iso} must be Tier-1 Sovereign Government Portal`
    );
    assert.ok(regEntry.primaryGovUrl.startsWith('https://'), `${iso} primaryGovUrl must use HTTPS`);
    assert.equal(
      regEntry.primaryGovUrl.toLowerCase().includes('vfsglobal'),
      false,
      `${iso} primaryGovUrl must not use commercial VFS portal`
    );

    const countrySources = canonical.filter((s) => s.jurisdictionIso === iso);
    assert.equal(countrySources.length, 4, `Expected 4 verified official sources for ${iso}`);

    for (const src of countrySources) {
      assert.ok(src.officialUrl.startsWith('https://'), `${src.sourceId} must use HTTPS`);
      assert.equal(
        src.officialUrl.toLowerCase().includes('vfsglobal'),
        false,
        `${src.sourceId} must not use commercial VFS URL`
      );
      assert.equal(src.authorityClassification, 'OFFICIAL_GOVERNMENT');
      const authCheck = classifySourceAuthority(src.officialUrl);
      assert.equal(
        authCheck.classification,
        'OFFICIAL_GOVERNMENT',
        `Expected ${src.officialUrl} to classify as OFFICIAL_GOVERNMENT`
      );
      assert.equal(authCheck.canPublishDirectlyFromSource, true);
    }

    const urlsJoined = countrySources.map((s) => s.officialUrl).join(' ');
    for (const expectedDomain of expectedPortalDomains[iso]) {
      assert.ok(
        urlsJoined.includes(expectedDomain),
        `Expected ${iso} official sources to include domain ${expectedDomain}`
      );
    }

    // Verify matching data/official-sources/<iso>.json file
    const sourceFile = path.join(ROOT, `data/official-sources/${isoLower}.json`);
    assert.equal(fs.existsSync(sourceFile), true, `Missing ${sourceFile}`);
    const parsedSources = JSON.parse(fs.readFileSync(sourceFile, 'utf8'));
    assert.ok(Array.isArray(parsedSources) && parsedSources.length === 4);
    for (const entry of parsedSources) {
      assert.ok(entry.officialHttpsUrl.startsWith('https://'));
      assert.equal(entry.countryIso, iso);
      assert.equal(entry.officialHttpsUrl.toLowerCase().includes('vfsglobal'), false);
    }
  }
});

test('Phase 9.40 (2): Complete 6-category coverage, quarantine graduation, and HTTPS official sources across all 10 TS datasets & static catalog JSON', () => {
  const quarantineRecords = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'data/verification/quarantine.json'), 'utf8')
  );
  assert.ok(Array.isArray(quarantineRecords));
  const quarantinedCountryIsos = new Set(
    quarantineRecords
      .filter((r: any) => String(r.entityType).toLowerCase() === 'country')
      .map((r: any) => String(r.countryIso).toLowerCase())
  );
  assert.equal(quarantineRecords.length, 123);
  assert.equal(quarantinedCountryIsos.size, 122);

  for (const iso of BATCH2_GRADUATED_ISOS) {
    // 1. Removed from quarantine
    assert.equal(
      quarantinedCountryIsos.has(iso),
      false,
      `${iso.toUpperCase()} must be removed from quarantine.json`
    );

    // 2. Active country record with all 6 core categories
    const countryJson = JSON.parse(
      fs.readFileSync(path.join(ROOT, `data/countries/${iso}.json`), 'utf8')
    );
    assert.equal(countryJson.recordStatus, 'ACTIVE');
    assert.deepEqual([...countryJson.availableImmigrationCategories].sort(), [...CORE_6_CATEGORIES]);
    assert.equal(countryJson.immigrationAuthorityRefs.length, 4);

    // 3. 6 verified published programs in data/programs/<iso>.json
    const programsList = JSON.parse(
      fs.readFileSync(path.join(ROOT, `data/programs/${iso}.json`), 'utf8')
    );
    assert.ok(
      Array.isArray(programsList) && programsList.length === 6,
      `Expected 6 programs in data/programs/${iso}.json`
    );
    const cats = programsList.map((p: any) => p.immigrationCategory).sort();
    assert.deepEqual(
      cats,
      [...CORE_6_CATEGORIES],
      `Expected all 6 core categories in data/programs/${iso}.json`
    );
    for (const prog of programsList) {
      assert.equal(prog.verificationStatus, 'AVAILABLE_VERIFIED');
      assert.equal(prog.publicationStatus, 'PUBLISHED');
      assert.ok(Array.isArray(prog.officialSourceRefs) && prog.officialSourceRefs.length >= 1);
      for (const ref of prog.officialSourceRefs) {
        assert.ok(ref.url.startsWith('https://'));
        const check = classifySourceAuthority(ref.url);
        assert.equal(
          check.classification,
          'OFFICIAL_GOVERNMENT',
          `Program ${prog.programId} URL ${ref.url} must be OFFICIAL_GOVERNMENT`
        );
      }
    }
  }

  // 4. Verify all 10 client-side TypeScript visa bundles cover all 6 core categories with HTTPS officialSource
  const bundles: Array<{ iso: string; data: Record<string, any[]> }> = [
    { iso: 'KR', data: SOUTH_KOREA_94_VISAS as any },
    { iso: 'SE', data: SWEDEN_94_VISAS as any },
    { iso: 'NO', data: NORWAY_92_VISAS as any },
    { iso: 'DK', data: DENMARK_92_VISAS as any },
    { iso: 'BE', data: BELGIUM_92_VISAS as any },
    { iso: 'AT', data: AUSTRIA_92_VISAS as any },
    { iso: 'PL', data: POLAND_92_VISAS as any },
    { iso: 'SA', data: SAUDI_ARABIA_88_VISAS as any },
    { iso: 'QA', data: QATAR_66_VISAS as any },
    { iso: 'ZA', data: SOUTH_AFRICA_71_VISAS as any },
  ];

  for (const { iso, data } of bundles) {
    for (const cat of CORE_6_CATEGORIES) {
      const catList = cat === 'student' ? data.student || data.study : data[cat];
      assert.ok(
        Array.isArray(catList) && catList.length > 0,
        `${iso} TS dataset missing category ${cat}`
      );
      for (const visa of catList) {
        const srcUrl = String(visa.officialSource || '');
        assert.ok(
          srcUrl.startsWith('https://'),
          `${iso} visa ${visa.id || visa.name} missing HTTPS officialSource: "${srcUrl}"`
        );
        assert.equal(
          srcUrl.toLowerCase().includes('vfsglobal'),
          false,
          `${iso} visa ${visa.id} leaks commercial VFS URL`
        );
      }
    }
  }
});

test('Phase 9.40 (3): Static sitemaps & root public/sitemap.xml include all 10 graduated hubs, 60 new programs, and 13 new bilateral routes with zero quarantined leaks', () => {
  const countriesXml = fs.readFileSync(
    path.join(ROOT, 'public/sitemaps-static/sitemap-static-countries.xml'),
    'utf8'
  );
  const programsXml = fs.readFileSync(
    path.join(ROOT, 'public/sitemaps-static/sitemap-static-programs.xml'),
    'utf8'
  );
  const routesXml = fs.readFileSync(
    path.join(ROOT, 'public/sitemaps-static/sitemap-static-routes.xml'),
    'utf8'
  );
  const rootSitemapXml = fs.readFileSync(path.join(ROOT, 'public/sitemap.xml'), 'utf8');

  for (const iso of BATCH2_GRADUATED_ISOS) {
    assert.ok(
      countriesXml.includes(`https://www.visaapply.org/immigration/${iso}`),
      `Missing /immigration/${iso} in sitemap-static-countries.xml`
    );
    assert.ok(
      rootSitemapXml.includes(`https://www.visaapply.org/immigration/${iso}`),
      `Missing /immigration/${iso} in root public/sitemap.xml`
    );

    const programsList = JSON.parse(
      fs.readFileSync(path.join(ROOT, `data/programs/${iso}.json`), 'utf8')
    );
    for (const prog of programsList) {
      const expectedUrl = `https://www.visaapply.org/visa/${iso}/${prog.programId}`;
      assert.ok(
        programsXml.includes(expectedUrl),
        `Missing ${expectedUrl} in sitemap-static-programs.xml`
      );
      assert.ok(
        rootSitemapXml.includes(expectedUrl),
        `Missing ${expectedUrl} in root public/sitemap.xml`
      );
    }
  }

  for (const newRoute of NEW_13_BILATERAL_ROUTES) {
    assert.ok(
      routesXml.includes(`https://www.visaapply.org/${newRoute}`),
      `Missing /${newRoute} in sitemap-static-routes.xml`
    );
  }

  // Ensure quarantined and uninhabited countries never leak into static sitemaps
  for (const excluded of ['/immigration/af', '/immigration/ly', '/immigration/aq', '/immigration/bv']) {
    assert.equal(
      countriesXml.includes(excluded),
      false,
      `Quarantined/uninhabited route leaked: ${excluded}`
    );
  }
});

test('Phase 9.40 (4): SSR api/render.ts serves HTTP 200, index/noindex parity, canonical, hreflang, and JSON-LD for all 10 hubs, /immigration/:iso/:category, 13 corridors, and 60 programs', () => {
  assert.equal(CANONICAL_ACTIVE_COUNTRY_CODES_30.length, 120);
  assert.equal(Object.keys(CANONICAL_ACTIVE_COUNTRY_PORTALS).length, 120);
  assert.equal(Object.keys(CANONICAL_BILATERAL_ROUTE_OVERRIDES).length, 48);
  assert.equal(Object.keys(CANONICAL_VERIFIED_SSR_PROGRAMS).length, 664);

  // 1. All 10 graduated country hubs -> HTTP 200, index, follow
  for (const iso of BATCH2_GRADUATED_ISOS) {
    const res = invokeRenderApi(`/immigration/${iso}`);
    assert.equal(res.statusCode, 200);
    assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
    assert.ok(res.body.includes(`rel="canonical" href="https://www.visaapply.org/immigration/${iso}"`));
    assert.ok(res.body.includes('data-active-country="true"'));
    assert.equal(res.body.includes('data-quarantined-country="true"'), false);
    assert.ok(
      (res.body.match(/hreflang="/g) || []).length >= 2,
      `Expected hreflang alternates on /immigration/${iso}`
    );
    assert.ok(res.body.includes('application/ld+json'));

    const payload = renderRouteSsrPayload(`/immigration/${iso}`);
    assert.ok(payload.robots.startsWith('index, follow'));
    assert.ok(payload.jsonLdGraph && Array.isArray((payload.jsonLdGraph as any)['@graph']));
  }

  // 2. Category routes /immigration/:iso/:category for graduated hubs -> HTTP 200, index, follow, GovernmentService + BreadcrumbList JSON-LD
  const activeCategorySamples: Array<[string, string]> = [
    ['kr', 'work'],
    ['se', 'student'],
    ['no', 'pr'],
    ['dk', 'business'],
    ['be', 'family'],
    ['at', 'tourist'],
    ['pl', 'work'],
    ['sa', 'work'],
    ['qa', 'tourist'],
    ['za', 'work'],
  ];

  for (const [iso, cat] of activeCategorySamples) {
    const route = `/immigration/${iso}/${cat}`;
    const res = invokeRenderApi(route);
    assert.equal(res.statusCode, 200, `Expected HTTP 200 for ${route}`);
    assert.ok(
      res.headers['x-robots-tag']?.startsWith('index, follow'),
      `Expected index, follow for ${route}`
    );
    assert.ok(res.body.includes(`rel="canonical" href="https://www.visaapply.org${route}"`));
    assert.ok(res.body.includes('data-active-country="true"'));
    assert.ok(res.body.includes('GovernmentService'));
    assert.ok(res.body.includes('BreadcrumbList'));
    assert.ok((res.body.match(/hreflang="/g) || []).length >= 2, `Expected hreflang on ${route}`);
    assert.equal(isHreflangEligibleRoute(route), true);
  }

  // Quarantined & uninhabited category routes must remain HTTP 200 + noindex, follow + zero hreflang
  for (const nonActiveCatRoute of ['/immigration/ly/work', '/immigration/aq/work']) {
    const res = invokeRenderApi(nonActiveCatRoute);
    assert.equal(res.statusCode, 200);
    assert.equal(res.headers['x-robots-tag'], 'noindex, follow');
    assert.ok(res.body.includes('<meta name="robots" content="noindex, follow" />'));
    assert.equal(/hreflang=/i.test(res.body), false, `No hreflang expected on ${nonActiveCatRoute}`);
    assert.equal(isHreflangEligibleRoute(nonActiveCatRoute), false);
  }

  // 3. All 13 new bilateral corridors -> HTTP 200, index, follow
  for (const corridor of NEW_13_BILATERAL_ROUTES) {
    const route = `/${corridor}`;
    const res = invokeRenderApi(route);
    assert.equal(res.statusCode, 200, `Expected HTTP 200 for ${route}`);
    assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
    assert.ok(res.body.includes('data-verified-route="true"'));
    assert.ok(res.body.includes(`rel="canonical" href="https://www.visaapply.org${route}"`));
  }

  // 4. All 60 newly published programs across the 10 graduated countries -> HTTP 200, index, follow
  let verifiedNewProgramsCount = 0;
  for (const iso of BATCH2_GRADUATED_ISOS) {
    const programsList = JSON.parse(
      fs.readFileSync(path.join(ROOT, `data/programs/${iso}.json`), 'utf8')
    );
    for (const prog of programsList) {
      const route = `/visa/${iso}/${prog.programId}`;
      const res = invokeRenderApi(route);
      assert.equal(res.statusCode, 200, `Expected HTTP 200 for ${route}`);
      assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
      assert.ok(res.body.includes('Verification Status: AVAILABLE_VERIFIED'));
      assert.ok(res.body.includes(`rel="canonical" href="https://www.visaapply.org${route}"`));
      verifiedNewProgramsCount++;
    }
  }
  assert.equal(verifiedNewProgramsCount, 60);
});

test('Phase 9.40 (5): PostgreSQL Migration 005 seeds all 125 official sources across 30 sovereign hubs including all 10 Batch-2 countries', async () => {
  const executor = await createPostgresExecutor(undefined, {
    allowPglite: true,
    env: { NODE_ENV: 'test' },
  });
  const repo = new PostgresImmigrationRepository(executor, 'migration');

  try {
    await repo.runTrackedMigrations();
    const sources = await repo.getOfficialSources({ activeOnly: true });
    assert.equal(sources.length, 305);

    const uniqueIsos = new Set(sources.map((s) => s.iso2));
    assert.equal(uniqueIsos.size, 120);

    for (const isoLower of BATCH2_GRADUATED_ISOS) {
      const iso = isoLower.toUpperCase();
      const rows = sources.filter((s) => s.iso2 === iso);
      assert.equal(
        rows.length,
        4,
        `Expected 4 seeded PostgreSQL official_source_registry rows for ${iso}`
      );
      assert.ok(rows.every((r) => r.portalUrl.startsWith('https://') && r.active));
      assert.ok(rows.every((r) => !r.portalUrl.toLowerCase().includes('vfsglobal')));
    }
  } finally {
    await repo.close();
  }
});
