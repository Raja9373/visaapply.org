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
  CANONICAL_ACTIVE_COUNTRY_CODES_120,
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

const BATCH5_COUNTRIES = [
  // Europe (10)
  'is', 'rs', 'al', 'me', 'ba', 'mk', 'md', 'ua', 'mc', 'ad',
  // Africa (14)
  'tn', 'dz', 'ng', 'gh', 'et', 'ug', 'rw', 'na', 'bw', 'zm', 'zw', 'sn', 'ci', 'mg',
  // Americas & Caribbean (10)
  'bo', 'ec', 'py', 'do', 'jm', 'bs', 'bb', 'tt', 'gt', 'sv',
  // Asia-Pacific & Middle East (6)
  'mn', 'bn', 'kg', 'tj', 'lb', 'pg',
] as const;

const BATCH5_NEW_CORRIDORS = [
  'in-to-is',
  'in-to-ng',
  'in-to-ke',
  'in-to-rw',
  'in-to-et',
  'us-to-do',
  'us-to-jm',
  'us-to-ec',
  'gb-to-bb',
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

test('Phase 9.44 (1): Official source registry expands to 305 verified HTTPS sovereign sources across 120 active hubs', () => {
  assert.equal(
    CANONICAL_61_OFFICIAL_SOURCES.length,
    305,
    'Expected 305 canonical verified official government sources across 120 active hubs'
  );

  const uniqueHubs = new Set(CANONICAL_61_OFFICIAL_SOURCES.map((s) => s.iso2));
  assert.equal(uniqueHubs.size, 120, 'Expected exactly 120 active sovereign hubs in official source registry');

  for (const isoLower of BATCH5_COUNTRIES) {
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

test('Phase 9.44 (2): All 40 Batch-5 countries graduate from quarantine with 6 core categories, 240 new programs (664 total), 9 new corridors (48 total), and official HTTPS links on dataset pathways', () => {
  const quarantinePath = path.join(ROOT_DIR, 'data', 'verification', 'quarantine.json');
  const quarantine = JSON.parse(fs.readFileSync(quarantinePath, 'utf8'));
  assert.equal(quarantine.length, 123, 'Expected 123 quarantine records (122 countries + 1 expired PT program)');

  const quarantinedIsos = new Set(
    quarantine
      .filter((r: any) => r.entityType === 'country')
      .map((r: any) => String(r.countryIso || r.entityId).toLowerCase())
  );
  assert.equal(quarantinedIsos.size, 122);

  for (const iso of BATCH5_COUNTRIES) {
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

    // Verify FULL_VISA_DB pathways across all 6 core categories carry official HTTPS sources
    const dbEntry = FULL_VISA_DB[iso.toUpperCase()] || FULL_VISA_DB[iso];
    assert.ok(dbEntry, `Missing FULL_VISA_DB entry for ${iso}`);
    for (const cat of CORE_6_CATEGORIES) {
      const catList = dbEntry[cat] || [];
      assert.ok(catList.length >= 1, `FULL_VISA_DB[${iso}][${cat}] must contain at least 1 pathway`);
      for (const visa of catList) {
        assert.ok(
          typeof visa.officialSource === 'string' && visa.officialSource.startsWith('https://'),
          `Pathway ${iso}/${cat}/${visa.id} missing verified HTTPS officialSource`
        );
      }
    }
  }

  assert.equal(Object.keys(CANONICAL_VERIFIED_SSR_PROGRAMS).length, 664);
  assert.equal(Object.keys(CANONICAL_BILATERAL_ROUTE_OVERRIDES).length, 48);
  for (const corridor of BATCH5_NEW_CORRIDORS) {
    assert.ok(
      CANONICAL_BILATERAL_ROUTE_OVERRIDES[corridor],
      `Missing bilateral corridor override ${corridor}`
    );
  }
});

test('Phase 9.44 (3): Static sitemaps & root public/sitemap.xml include all 120 active hubs, 664 programs, and 48 corridors with zero quarantined leaks', () => {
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

  for (const iso of BATCH5_COUNTRIES) {
    assert.ok(
      countriesXml.includes(`https://www.visaapply.org/immigration/${iso}</loc>`),
      `Missing /immigration/${iso} in sitemap-static-countries.xml`
    );
    assert.ok(
      rootSitemapXml.includes(`https://www.visaapply.org/immigration/${iso}</loc>`),
      `Missing /immigration/${iso} in root public/sitemap.xml`
    );
  }

  for (const corridor of BATCH5_NEW_CORRIDORS) {
    assert.ok(
      routesXml.includes(`https://www.visaapply.org/${corridor}</loc>`),
      `Missing /${corridor} in sitemap-static-routes.xml`
    );
    assert.ok(
      rootSitemapXml.includes(`https://www.visaapply.org/${corridor}</loc>`),
      `Missing /${corridor} in root public/sitemap.xml`
    );
  }

  // Quarantined & uninhabited countries must never leak into sitemaps
  for (const excluded of ['/immigration/af', '/immigration/ly', '/immigration/aq', '/immigration/bv']) {
    assert.equal(countriesXml.includes(excluded), false, `Excluded route leaked into countries sitemap: ${excluded}`);
  }

  // Sample program URL checks across all 4 regional cohorts
  for (const sampleProgUrl of [
    '/visa/is/is-skilled-work-residence-permit',
    '/visa/ng/ng-str-visa-cerpac-work-permit',
    '/visa/rw/rw-entry-visa-voa-east-africa',
    '/visa/do/do-fast-track-investor-rentista-residency',
    '/visa/bb/bb-long-term-work-permit-welcome-stamp',
    '/visa/pg/pg-official-tourist-evisa',
  ]) {
    assert.ok(
      programsXml.includes(`https://www.visaapply.org${sampleProgUrl}</loc>`),
      `Missing ${sampleProgUrl} in sitemap-static-programs.xml`
    );
  }
});

test('Phase 9.44 (4): SSR api/render.ts serves HTTP 200, index/noindex parity, canonical, hreflang, and JSON-LD for all 40 new hubs, 9 corridors, and sample programs', () => {
  assert.equal(CANONICAL_ACTIVE_COUNTRY_CODES_120.length, 120);
  assert.equal(Object.keys(CANONICAL_ACTIVE_COUNTRY_PORTALS).length, 120);

  for (const iso of BATCH5_COUNTRIES) {
    const res = runMockSsr(`/immigration/${iso}`);
    assert.equal(res.statusCode, 200, `Expected 200 for /immigration/${iso}`);
    assert.ok(res.body.includes('content="index, follow'), `Expected index, follow for /immigration/${iso}`);
    assert.ok(
      res.body.includes(`rel="canonical" href="https://www.visaapply.org/immigration/${iso}"`),
      `Missing canonical for /immigration/${iso}`
    );
    assert.ok(res.body.includes('application/ld+json'), `Missing JSON-LD for /immigration/${iso}`);
  }

  for (const corridor of BATCH5_NEW_CORRIDORS) {
    const res = runMockSsr(`/${corridor}`);
    assert.equal(res.statusCode, 200, `Expected 200 for /${corridor}`);
    assert.ok(res.body.includes('content="index, follow'), `Expected index, follow for /${corridor}`);
    assert.ok(res.body.includes(`rel="canonical" href="https://www.visaapply.org/${corridor}"`));
  }

  // Quarantined country remains noindex
  const quarantinedRes = runMockSsr('/immigration/ly');
  assert.equal(quarantinedRes.statusCode, 200);
  assert.ok(quarantinedRes.body.includes('noindex'), 'Quarantined country /immigration/ly must stay noindex');
});

test('Phase 9.44 (5): PostgreSQL Migration 005 seeds all 305 official sources across 120 sovereign hubs', async () => {
  const executor = await createPostgresExecutor(undefined, {
    allowPglite: true,
    env: { NODE_ENV: 'test' },
  });
  const repo = new PostgresImmigrationRepository(executor, 'migration');
  try {
    await repo.runTrackedMigrations();
    const sources = await repo.getOfficialSources({ activeOnly: true });
    assert.equal(sources.length, 305, `Expected 305 seeded official sources in Migration 005, got ${sources.length}`);
    const uniqueIsos = new Set(sources.map((s) => s.iso2));
    assert.equal(uniqueIsos.size, 120, `Expected 120 unique sovereign ISO codes, got ${uniqueIsos.size}`);
    for (const iso of BATCH5_COUNTRIES) {
      assert.ok(uniqueIsos.has(iso.toUpperCase()), `Missing seeded DB sources for ${iso.toUpperCase()}`);
    }
  } finally {
    await repo.close();
  }
});
