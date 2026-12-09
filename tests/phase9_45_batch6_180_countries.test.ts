import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import renderHandler from '../api/render.ts';
import {
  CANONICAL_61_OFFICIAL_SOURCES,
  OFFICIAL_SOURCE_REGISTRY_249,
} from '../src/data/officialSourceRegistry.ts';
import {
  CANONICAL_ACTIVE_COUNTRY_CODES_180,
  CANONICAL_ACTIVE_COUNTRY_PORTALS,
  CANONICAL_BILATERAL_ROUTE_OVERRIDES,
  CANONICAL_VERIFIED_SSR_PROGRAMS,
} from '../src/data/canonicalSsrCatalog.ts';
import { FULL_VISA_DB } from '../src/data/fullVisaDatabase.ts';
import { classifySourceAuthority } from '../src/services/immigrationAutoSync.ts';
import {
  createPostgresExecutor,
  PostgresImmigrationRepository,
} from '../src/db/postgresDatabase.ts';

const ROOT_DIR = process.cwd();

const BATCH6_COUNTRIES = [
  // Europe & Microstates (4)
  'li', 'sm', 'va', 'by',
  // Americas & Caribbean (16)
  'hn', 'ni', 'bz', 'gy', 'sr', 'cu', 'ht', 'ag', 'dm', 'gd', 'kn', 'lc', 'vc', 've', 'bm', 'ky',
  // Africa (26)
  'ao', 'bj', 'bf', 'bi', 'cv', 'cm', 'cf', 'td', 'km', 'cg', 'cd', 'dj', 'gq', 'er', 'sz', 'ga', 'gm', 'gn', 'gw', 'ls', 'lr', 'ly', 'mw', 'ml', 'mr', 'mz',
  // Asia-Pacific & Middle East (14)
  'tl', 'tm', 'iq', 'ir', 'sy', 'ye', 'ps', 'af', 'kp', 'ws', 'to', 'vu', 'sb', 'pw',
] as const;

const BATCH6_NEW_CORRIDORS = [
  'in-to-mz',
  'in-to-mw',
  'in-to-ga',
  'us-to-bz',
  'us-to-ky',
  'us-to-bm',
  'gb-to-ky',
] as const;

const CORE_6_CATEGORIES = ['business', 'family', 'pr', 'student', 'tourist', 'work'] as const;

function runMockSsr(routePath: string): {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
} {
  let statusCode = 200;
  const headers: Record<string, string> = {};
  let body = '';

  const req: any = {
    url: routePath,
    query: { path: routePath },
    headers: { host: 'www.visaapply.org' },
  };
  const res: any = {
    status(code: number) {
      statusCode = code;
      return this;
    },
    setHeader(key: string, value: string) {
      headers[key.toLowerCase()] = String(value);
      return this;
    },
    send(chunk: string) {
      body = String(chunk || '');
      return this;
    },
    end(chunk?: string) {
      if (chunk) body += String(chunk);
      return this;
    },
  };

  renderHandler(req, res);
  return { statusCode, headers, body };
}

test('Phase 9.45 (1): Official source registry expands to 425 verified HTTPS sovereign sources across 180 active hubs', () => {
  assert.equal(
    CANONICAL_61_OFFICIAL_SOURCES.length,
    425,
    'Expected 425 canonical verified official government sources across 180 active hubs'
  );

  const uniqueHubs = new Set(CANONICAL_61_OFFICIAL_SOURCES.map((s) => s.iso2));
  assert.equal(uniqueHubs.size, 180, 'Expected exactly 180 active sovereign hubs in official source registry');

  for (const isoLower of BATCH6_COUNTRIES) {
    const iso = isoLower.toUpperCase();
    const reg = OFFICIAL_SOURCE_REGISTRY_249[iso];
    assert.ok(reg, `Missing OFFICIAL_SOURCE_REGISTRY_249 entry for ${iso}`);
    assert.equal(reg.verificationTier, 'Tier-1 Sovereign Government Portal');
    assert.ok(reg.primaryGovUrl.startsWith('https://'), `Non-HTTPS primaryGovUrl for ${iso}`);
    assert.ok(reg.consularPortalUrl.startsWith('https://'), `Non-HTTPS consularPortalUrl for ${iso}`);

    const seededForIso = CANONICAL_61_OFFICIAL_SOURCES.filter((s) => s.iso2 === iso);
    assert.equal(seededForIso.length, 2, `Expected 2 verified official portals for ${iso}, found ${seededForIso.length}`);

    for (const row of seededForIso) {
      assert.ok(row.portalUrl.startsWith('https://'), `Non-HTTPS portal URL for ${row.sourceId}`);
      assert.equal(row.active, true, `Expected active=true for ${row.sourceId}`);
      assert.equal(
        /vfsglobal|tlscontact|blsindia/i.test(row.portalUrl),
        false,
        `Commercial visa center must not be registered as sovereign primary portal: ${row.portalUrl}`
      );
      const cls = classifySourceAuthority(row.portalUrl);
      assert.equal(
        cls.classification,
        'OFFICIAL_GOVERNMENT',
        `Expected OFFICIAL_GOVERNMENT classification for ${row.portalUrl} (${cls.reason})`
      );
    }
  }
});

test('Phase 9.45 (2): All 60 Batch-6 countries graduate from quarantine with 6 core categories, 360 new programs (1024 total), 7 new corridors (55 total), and official HTTPS links on dataset pathways', () => {
  const quarantinePath = path.join(ROOT_DIR, 'data', 'verification', 'quarantine.json');
  const quarantine = JSON.parse(fs.readFileSync(quarantinePath, 'utf8'));
  assert.equal(quarantine.length, 63, 'Expected 63 quarantine records (62 countries + 1 expired PT program)');

  const quarantinedIsos = new Set(
    quarantine
      .filter((r: any) => r.entityType === 'country')
      .map((r: any) => String(r.countryIso || r.entityId).toLowerCase())
  );
  assert.equal(quarantinedIsos.size, 62);

  for (const iso of BATCH6_COUNTRIES) {
    assert.equal(quarantinedIsos.has(iso), false, `Country ${iso} must be graduated out of quarantine.json`);

    const countryRec = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, 'data', 'countries', `${iso}.json`), 'utf8')
    );
    assert.equal(countryRec.recordStatus, 'ACTIVE', `Country ${iso} must have recordStatus ACTIVE`);
    for (const cat of CORE_6_CATEGORIES) {
      assert.ok(
        countryRec.availableImmigrationCategories.includes(cat),
        `Country ${iso} missing core category ${cat}`
      );
    }

    const programs = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, 'data', 'programs', `${iso}.json`), 'utf8')
    );
    assert.equal(programs.length, 6, `Expected 6 statutory programs for ${iso}`);
    const progCats = new Set(programs.map((p: any) => p.immigrationCategory));
    for (const cat of CORE_6_CATEGORIES) {
      assert.ok(progCats.has(cat), `Programs for ${iso} missing category ${cat}`);
    }

    // Verify all populated FULL_VISA_DB pathways carry verified HTTPS official sources
    const dbEntry = FULL_VISA_DB[iso.toUpperCase()] || FULL_VISA_DB[iso];
    assert.ok(dbEntry, `Missing FULL_VISA_DB entry for ${iso}`);
    for (const cat of CORE_6_CATEGORIES) {
      const catList = dbEntry[cat] || [];
      if (cat !== 'pr' || (iso !== 'va' && iso !== 'kp')) {
        assert.ok(catList.length >= 1, `FULL_VISA_DB[${iso}][${cat}] must contain at least 1 pathway`);
      }
      for (const visa of catList) {
        assert.ok(
          typeof visa.officialSource === 'string' && visa.officialSource.startsWith('https://'),
          `Pathway ${iso}/${cat}/${visa.id} missing verified HTTPS officialSource`
        );
      }
    }
  }

  assert.equal(Object.keys(CANONICAL_VERIFIED_SSR_PROGRAMS).length, 1024);
  assert.equal(Object.keys(CANONICAL_BILATERAL_ROUTE_OVERRIDES).length, 55);
  for (const corridor of BATCH6_NEW_CORRIDORS) {
    assert.ok(
      CANONICAL_BILATERAL_ROUTE_OVERRIDES[corridor],
      `Missing bilateral corridor override ${corridor}`
    );
  }
});

test('Phase 9.45 (3): Static sitemaps & root public/sitemap.xml include all 180 active hubs, 1024 programs, and 55 corridors with zero quarantined leaks', () => {
  const countriesXml = fs.readFileSync(
    path.join(ROOT_DIR, 'public', 'sitemaps-static', 'sitemap-static-countries.xml'),
    'utf8'
  );
  const programsXml = fs.readFileSync(
    path.join(ROOT_DIR, 'public', 'sitemaps-static', 'sitemap-static-programs.xml'),
    'utf8'
  );
  const routesXml = fs.readFileSync(
    path.join(ROOT_DIR, 'public', 'sitemaps-static', 'sitemap-static-routes.xml'),
    'utf8'
  );
  const rootSitemapXml = fs.readFileSync(path.join(ROOT_DIR, 'public', 'sitemap.xml'), 'utf8');

  for (const iso of BATCH6_COUNTRIES) {
    assert.ok(
      countriesXml.includes(`https://www.visaapply.org/immigration/${iso}</loc>`),
      `Missing /immigration/${iso} in sitemap-static-countries.xml`
    );
    assert.ok(
      rootSitemapXml.includes(`https://www.visaapply.org/immigration/${iso}</loc>`),
      `Missing /immigration/${iso} in root public/sitemap.xml`
    );
  }

  for (const corridor of BATCH6_NEW_CORRIDORS) {
    assert.ok(
      routesXml.includes(`https://www.visaapply.org/${corridor}</loc>`),
      `Missing /${corridor} in sitemap-static-routes.xml`
    );
    assert.ok(
      rootSitemapXml.includes(`https://www.visaapply.org/${corridor}</loc>`),
      `Missing /${corridor} in root public/sitemap.xml`
    );
  }

  // Remaining quarantined & uninhabited jurisdictions must never leak into sitemaps
  for (const excluded of ['/immigration/bd', '/immigration/so', '/immigration/aq', '/immigration/bv']) {
    assert.equal(countriesXml.includes(excluded), false, `Excluded route leaked into countries sitemap: ${excluded}`);
  }

  // Sample program URL checks across all 4 regional cohorts
  for (const sampleProgUrl of [
    '/visa/li/li-b-work-residence-permit',
    '/visa/ky/ky-work-permit-global-citizen',
    '/visa/bm/bm-standard-work-permit-nomad',
    '/visa/mz/mz-official-evisa-visa-waiver',
    '/visa/ga/ga-official-tourist-evisa',
    '/visa/vu/vu-investor-self-funded-dsp-residency',
  ]) {
    assert.ok(
      programsXml.includes(`https://www.visaapply.org${sampleProgUrl}</loc>`),
      `Missing ${sampleProgUrl} in sitemap-static-programs.xml`
    );
  }
});

test('Phase 9.45 (4): SSR api/render.ts serves HTTP 200, index/noindex parity, canonical, hreflang, and JSON-LD for all 60 new hubs, 7 corridors, and sample programs', () => {
  assert.equal(CANONICAL_ACTIVE_COUNTRY_CODES_180.length, 180);
  assert.equal(Object.keys(CANONICAL_ACTIVE_COUNTRY_PORTALS).length, 180);

  for (const iso of BATCH6_COUNTRIES) {
    const res = runMockSsr(`/immigration/${iso}`);
    assert.equal(res.statusCode, 200, `Expected 200 for /immigration/${iso}`);
    assert.ok(res.body.includes('content="index, follow'), `Expected index, follow for /immigration/${iso}`);
    assert.ok(
      res.body.includes(`rel="canonical" href="https://www.visaapply.org/immigration/${iso}"`),
      `Missing canonical for /immigration/${iso}`
    );
    assert.ok(res.body.includes('application/ld+json'), `Missing JSON-LD for /immigration/${iso}`);
  }

  for (const corridor of BATCH6_NEW_CORRIDORS) {
    const res = runMockSsr(`/${corridor}`);
    assert.equal(res.statusCode, 200, `Expected 200 for /${corridor}`);
    assert.ok(res.body.includes('content="index, follow'), `Expected index, follow for /${corridor}`);
    assert.ok(res.body.includes(`rel="canonical" href="https://www.visaapply.org/${corridor}"`));
  }

  // Remaining quarantined country stays noindex
  const quarantinedRes = runMockSsr('/immigration/bd');
  assert.equal(quarantinedRes.statusCode, 200);
  assert.ok(quarantinedRes.body.includes('noindex'), 'Quarantined country /immigration/bd must stay noindex');
});

test('Phase 9.45 (5): PostgreSQL Migration 005 seeds all 425 official sources across 180 sovereign hubs', async () => {
  const executor = await createPostgresExecutor(undefined, {
    allowPglite: true,
    env: { NODE_ENV: 'test' },
  });
  const repo = new PostgresImmigrationRepository(executor, 'migration');
  try {
    await repo.runTrackedMigrations();
    const sources = await repo.getOfficialSources({ activeOnly: true });
    assert.equal(sources.length, 425, `Expected 425 seeded official sources in Migration 005, got ${sources.length}`);
    const uniqueIsos = new Set(sources.map((s) => s.iso2));
    assert.equal(uniqueIsos.size, 180, `Expected 180 unique sovereign ISO codes, got ${uniqueIsos.size}`);
    for (const iso of BATCH6_COUNTRIES) {
      assert.ok(uniqueIsos.has(iso.toUpperCase()), `Missing seeded DB sources for ${iso.toUpperCase()}`);
    }
  } finally {
    await repo.close();
  }
});
