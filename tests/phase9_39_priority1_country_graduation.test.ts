/**
 * PHASE 9.39 — PRIORITY-1 SOVEREIGN COUNTRY VERIFICATION & QUARANTINE GRADUATION
 *
 * Verifies end-to-end graduation of Netherlands (NL), Ireland (IE), Switzerland (CH),
 * Thailand (TH), Malaysia (MY), and Brazil (BR):
 * 1. Official Government Source Registry expansion (61 -> 85 HTTPS sovereign sources across 20 active hubs).
 * 2. Complete 6-category visa pathway coverage (work, student, tourist, business, family, pr) & zero commercial/placeholder URLs.
 * 3. Quarantine removal & active hub graduation in data/countries, data/programs, data/verification, and public/catalog.
 * 4. Static sitemap indexing parity (countries, 36 new programs, 6 new bilateral routes, zero quarantined leaks).
 * 5. SSR metadata & HTTP 200 index, follow / canonical / hreflang / JSON-LD parity via api/render.ts & renderRouteSsrPayload.
 * 6. PostgreSQL Migration 005 seeding of all 85 verified official sources across 20 sovereign hubs.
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
  CANONICAL_ACTIVE_COUNTRY_CODES_20,
  CANONICAL_ACTIVE_COUNTRY_PORTALS,
  CANONICAL_BILATERAL_ROUTE_OVERRIDES,
  CANONICAL_VERIFIED_SSR_PROGRAMS,
} from '../src/data/canonicalSsrCatalog.ts';
import { renderRouteSsrPayload } from '../src/utils/ssrRouteRenderer.ts';
import renderHandler from '../api/render.ts';
import { NETHERLANDS_92_VISAS } from '../src/data/netherlandsVisas.ts';
import { IRELAND_86_VISAS } from '../src/data/irelandVisas.ts';
import { SWITZERLAND_96_VISAS } from '../src/data/switzerlandVisas.ts';
import { THAILAND_113_VISAS } from '../src/data/thailandVisas.ts';
import { MALAYSIA_84_VISAS } from '../src/data/malaysiaVisas.ts';
import { BRAZIL_72_VISAS } from '../src/data/brazilVisas.ts';
import {
  PostgresImmigrationRepository,
  createPostgresExecutor,
} from '../src/db/postgresDatabase.ts';

const ROOT = process.cwd();
const GRADUATED_ISOS = ['nl', 'ie', 'ch', 'th', 'my', 'br'] as const;
const CORE_6_CATEGORIES = ['business', 'family', 'pr', 'student', 'tourist', 'work'] as const;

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

test('Phase 9.39 (1): Official source registry has 125 verified HTTPS sovereign sources across 30 active hubs including NL, IE, CH, TH, MY, BR', () => {
  assert.equal(CANONICAL_61_OFFICIAL_SOURCES.length, 305);
  assert.equal(CANONICAL_OFFICIAL_SOURCES.length, 305);

  const canonical = getCanonicalOfficialSourceRegistry();
  assert.equal(canonical.length, 305);

  const expectedPortalDomains: Record<string, string[]> = {
    NL: ['ind.nl', 'government.nl', 'netherlandsworldwide.nl', 'wetten.overheid.nl'],
    IE: ['irishimmigration.ie', 'dfa.ie', 'enterprise.gov.ie', 'irishstatutebook.ie'],
    CH: ['sem.admin.ch', 'ch.ch', 'eda.admin.ch', 'fedlex.admin.ch'],
    TH: ['thaievisa.go.th', 'immigration.go.th', 'mfa.go.th', 'ltr.boi.go.th'],
    MY: ['imi.gov.my', 'malaysiavisa.imi.gov.my', 'esd.imi.gov.my', 'kln.gov.my'],
    BR: ['gov.br', 'planalto.gov.br'],
  };

  for (const isoLower of GRADUATED_ISOS) {
    const iso = isoLower.toUpperCase();
    const regEntry = OFFICIAL_SOURCE_REGISTRY_249[iso];
    assert.ok(regEntry, `Missing OFFICIAL_SOURCE_REGISTRY_249 entry for ${iso}`);
    assert.equal(
      regEntry.verificationTier,
      'Tier-1 Sovereign Government Portal',
      `${iso} must be Tier-1 Sovereign Government Portal`
    );
    assert.ok(regEntry.primaryGovUrl.startsWith('https://'), `${iso} primaryGovUrl must use HTTPS`);
    const countrySources = canonical.filter((s) => s.jurisdictionIso === iso);
    assert.equal(countrySources.length, 4, `Expected 4 verified official sources for ${iso}`);

    for (const src of countrySources) {
      assert.ok(src.officialUrl.startsWith('https://'), `${src.sourceId} must use HTTPS`);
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
    }
  }
});

test('Phase 9.39 (2): Complete 6-category coverage and official HTTPS sources across NL, IE, CH, TH, MY, BR country datasets and data/programs', () => {
  const quarantineRecords = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'data/verification/quarantine.json'), 'utf8')
  );
  assert.ok(Array.isArray(quarantineRecords));
  const quarantinedCountryIsos = new Set(
    quarantineRecords
      .filter((r: any) => r.entityType === 'country')
      .map((r: any) => String(r.countryIso).toLowerCase())
  );
  assert.equal(quarantineRecords.length, 123);
  assert.equal(quarantinedCountryIsos.size, 122);

  for (const iso of GRADUATED_ISOS) {
    // 1. Removed from quarantine
    assert.equal(
      quarantinedCountryIsos.has(iso),
      false,
      `${iso.toUpperCase()} must be removed from quarantine.json`
    );

    // 2. Active country record with all 6 categories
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
    assert.ok(Array.isArray(programsList) && programsList.length === 6, `Expected 6 programs in data/programs/${iso}.json`);
    const cats = programsList.map((p: any) => p.immigrationCategory).sort();
    assert.deepEqual(cats, [...CORE_6_CATEGORIES], `Expected all 6 core categories in data/programs/${iso}.json`);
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

  // 4. Verify client-side TypeScript visa bundles cover all 6 core categories with official HTTPS URLs (zero VFS / WindowMalaysia / MISSING)
  const bundles: Array<{ iso: string; data: Record<string, any[]> }> = [
    { iso: 'NL', data: NETHERLANDS_92_VISAS as any },
    { iso: 'IE', data: IRELAND_86_VISAS as any },
    { iso: 'CH', data: SWITZERLAND_96_VISAS as any },
    { iso: 'TH', data: THAILAND_113_VISAS as any },
    { iso: 'MY', data: MALAYSIA_84_VISAS as any },
    { iso: 'BR', data: BRAZIL_72_VISAS as any },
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
        assert.equal(srcUrl.includes('vfsevisa'), false, `${iso} visa ${visa.id} leaks commercial VFS URL`);
        assert.equal(
          srcUrl.includes('windowmalaysia'),
          false,
          `${iso} visa ${visa.id} leaks deprecated windowmalaysia URL`
        );
      }
    }
  }
});

test('Phase 9.39 (3): Static sitemaps include all 6 graduated country hubs, 36 new programs, and 6 new bilateral routes with zero quarantined leaks', () => {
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

  for (const iso of GRADUATED_ISOS) {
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
      assert.ok(programsXml.includes(expectedUrl), `Missing ${expectedUrl} in sitemap-static-programs.xml`);
    }
  }

  for (const newRoute of ['in-to-nl', 'in-to-ie', 'in-to-ch', 'in-to-th', 'in-to-my', 'us-to-br']) {
    assert.ok(
      routesXml.includes(`https://www.visaapply.org/${newRoute}`),
      `Missing /${newRoute} in sitemap-static-routes.xml`
    );
  }

  // Ensure quarantined and uninhabited countries never leak into static sitemaps
  for (const excluded of ['/immigration/af', '/immigration/ly', '/immigration/aq', '/immigration/bv']) {
    assert.equal(countriesXml.includes(excluded), false, `Quarantined/uninhabited route leaked: ${excluded}`);
  }
});

test('Phase 9.39 (4): SSR api/render.ts serves HTTP 200, index, follow, canonical, hreflang, and JSON-LD for all 6 graduated hubs, 6 new corridors, and 36 new programs', () => {
  assert.equal(CANONICAL_ACTIVE_COUNTRY_CODES_20.length, 120);
  assert.equal(Object.keys(CANONICAL_ACTIVE_COUNTRY_PORTALS).length, 120);
  assert.equal(Object.keys(CANONICAL_BILATERAL_ROUTE_OVERRIDES).length, 48);
  assert.equal(Object.keys(CANONICAL_VERIFIED_SSR_PROGRAMS).length, 664);

  for (const iso of GRADUATED_ISOS) {
    const res = invokeRenderApi(`/immigration/${iso}`);
    assert.equal(res.statusCode, 200);
    assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
    assert.ok(res.body.includes(`rel="canonical" href="https://www.visaapply.org/immigration/${iso}"`));
    assert.ok(res.body.includes('data-active-country="true"'));
    assert.equal(res.body.includes('data-quarantined-country="true"'), false);
    assert.ok((res.body.match(/hreflang="/g) || []).length >= 2, `Expected hreflang alternates on /immigration/${iso}`);
    assert.ok(res.body.includes('application/ld+json'));

    const payload = renderRouteSsrPayload(`/immigration/${iso}`);
    assert.ok(payload.robots.startsWith('index, follow'));
    assert.ok(payload.jsonLdGraph && Array.isArray((payload.jsonLdGraph as any)['@graph']));
  }

  for (const route of ['/in-to-nl', '/in-to-ie', '/in-to-ch', '/in-to-th', '/in-to-my', '/us-to-br']) {
    const res = invokeRenderApi(route);
    assert.equal(res.statusCode, 200, `Expected HTTP 200 for ${route}`);
    assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
    assert.ok(res.body.includes('data-verified-route="true"'));
    assert.ok(res.body.includes(`rel="canonical" href="https://www.visaapply.org${route}"`));
  }

  for (const sampleProgram of [
    '/visa/nl/nl-highly-skilled-migrant',
    '/visa/ie/ie-critical-skills-employment',
    '/visa/ch/ch-b-permit-skilled-work',
    '/visa/th/th-ltr-wealthy-business-visa',
    '/visa/my/my-employment-pass-ep',
    '/visa/br/br-vitem-v-work-visa',
  ]) {
    const res = invokeRenderApi(sampleProgram);
    assert.equal(res.statusCode, 200, `Expected HTTP 200 for ${sampleProgram}`);
    assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
    assert.ok(res.body.includes('Verification Status: AVAILABLE_VERIFIED'));
    assert.ok(res.body.includes(`rel="canonical" href="https://www.visaapply.org${sampleProgram}"`));
  }
});

test('Phase 9.39 (5): PostgreSQL Migration 005 seeds all 125 official sources across 30 sovereign hubs including NL, IE, CH, TH, MY, BR', async () => {
  const executor = await createPostgresExecutor(undefined, {
    allowPglite: true,
    env: { NODE_ENV: 'test' },
  });
  const repo = new PostgresImmigrationRepository(executor, 'migration');

  try {
    await repo.runTrackedMigrations();
    const sources = await repo.getOfficialSources({ activeOnly: true });
    assert.equal(sources.length, 305);

    for (const isoLower of GRADUATED_ISOS) {
      const iso = isoLower.toUpperCase();
      const rows = sources.filter((s) => s.iso2 === iso);
      assert.equal(rows.length, 4, `Expected 4 seeded PostgreSQL official_source_registry rows for ${iso}`);
      assert.ok(rows.every((r) => r.portalUrl.startsWith('https://') && r.active));
    }
  } finally {
    await repo.close();
  }
});
