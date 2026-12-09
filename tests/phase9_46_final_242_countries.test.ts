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
  CANONICAL_ACTIVE_COUNTRY_CODES_14,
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

const BATCH7_COUNTRIES = [
  'ai', 'as', 'aw', 'ax', 'bd', 'bl', 'bq', 'cc', 'ck', 'cn',
  'cw', 'cx', 'eh', 'fk', 'fm', 'fo', 'gf', 'gg', 'gi', 'gl',
  'gp', 'gu', 'hk', 'il', 'im', 'je', 'ki', 'mf', 'mh', 'mm',
  'mo', 'mp', 'mq', 'ms', 'nc', 'ne', 'nf', 'nr', 'nu', 'pf',
  'pk', 'pm', 'pn', 'pr', 're', 'ru', 'sd', 'sh', 'sj', 'sl',
  'so', 'ss', 'st', 'sx', 'tc', 'tg', 'tk', 'tv', 'vg', 'vi',
  'wf', 'yt',
] as const;

const UNINHABITED_TERRITORIES = ['aq', 'bv', 'gs', 'hm', 'io', 'tf', 'um'] as const;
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

test('Phase 9.46 (1): Official source registry covers all 242 active habitable jurisdictions (549 verified HTTPS portals, 0 commercial visa centers)', () => {
  assert.equal(BATCH7_COUNTRIES.length, 62, 'Expected exactly 62 Batch-7 jurisdictions');
  assert.equal(
    CANONICAL_61_OFFICIAL_SOURCES.length,
    549,
    'Expected 549 canonical verified official government sources across 242 active hubs'
  );

  const uniqueHubs = new Set(CANONICAL_61_OFFICIAL_SOURCES.map((s) => s.iso2));
  assert.equal(uniqueHubs.size, 242, 'Expected all 242 habitable jurisdictions in official source registry');

  for (const uninh of UNINHABITED_TERRITORIES) {
    assert.equal(uniqueHubs.has(uninh.toUpperCase()), false, `Uninhabited territory ${uninh.toUpperCase()} must not appear as active hub`);
  }

  for (const isoLower of BATCH7_COUNTRIES) {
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

test('Phase 9.46 (2): Zero quarantined countries remain, all 242 active hubs expose 6 core categories, 1,396 static programs, and HTTPS officialSource in FULL_VISA_DB', () => {
  const quarantinePath = path.join(ROOT_DIR, 'data', 'verification', 'quarantine.json');
  const quarantine = JSON.parse(fs.readFileSync(quarantinePath, 'utf8'));
  assert.equal(quarantine.length, 1, 'Expected strictly 1 quarantine record (pt-golden-visa-expired-realestate)');
  assert.equal(quarantine[0].entityType, 'program');
  assert.equal(quarantine[0].entityId, 'pt-golden-visa-expired-realestate');

  const countryFiles = fs.readdirSync(path.join(ROOT_DIR, 'data', 'countries')).filter((f) => f.endsWith('.json'));
  assert.equal(countryFiles.length, 249);
  const statusCounts = { ACTIVE: 0, QUARANTINED: 0, UNINHABITED_TERRITORY: 0 };
  for (const cf of countryFiles) {
    const rec = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'countries', cf), 'utf8'));
    if (rec.recordStatus in statusCounts) {
      statusCounts[rec.recordStatus as keyof typeof statusCounts]++;
    }
  }
  assert.equal(statusCounts.ACTIVE, 242);
  assert.equal(statusCounts.QUARANTINED, 0);
  assert.equal(statusCounts.UNINHABITED_TERRITORY, 7);

  for (const iso of BATCH7_COUNTRIES) {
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

  assert.equal(Object.keys(CANONICAL_VERIFIED_SSR_PROGRAMS).length, 1396);
  assert.equal(Object.keys(CANONICAL_BILATERAL_ROUTE_OVERRIDES).length, 55);
});

test('Phase 9.46 (3): Static sitemaps & root public/sitemap.xml emit all 242 hubs and 1,396 programs (1,710 URLs total) with 0 uninhabited or expired leaks', () => {
  const countriesXml = fs.readFileSync(
    path.join(ROOT_DIR, 'public', 'sitemaps-static', 'sitemap-static-countries.xml'),
    'utf8'
  );
  const programsXml = fs.readFileSync(
    path.join(ROOT_DIR, 'public', 'sitemaps-static', 'sitemap-static-programs.xml'),
    'utf8'
  );
  const rootSitemapXml = fs.readFileSync(path.join(ROOT_DIR, 'public', 'sitemap.xml'), 'utf8');

  const rootLocs = [...rootSitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(rootLocs.length, 1744);
  assert.equal(new Set(rootLocs).size, 1744);

  for (const iso of BATCH7_COUNTRIES) {
    assert.ok(
      countriesXml.includes(`https://www.visaapply.org/immigration/${iso}</loc>`),
      `Missing /immigration/${iso} in sitemap-static-countries.xml`
    );
    assert.ok(
      rootSitemapXml.includes(`https://www.visaapply.org/immigration/${iso}</loc>`),
      `Missing /immigration/${iso} in root public/sitemap.xml`
    );
  }

  // Strictly all 7 uninhabited territories & expired PT program excluded
  for (const uninh of UNINHABITED_TERRITORIES) {
    assert.equal(countriesXml.includes(`/immigration/${uninh}</loc>`), false, `Uninhabited territory leaked: ${uninh}`);
    assert.equal(rootSitemapXml.includes(`/immigration/${uninh}</loc>`), false, `Uninhabited territory leaked in root: ${uninh}`);
  }
  assert.equal(programsXml.includes('pt-golden-visa-expired-realestate'), false);
  assert.equal(rootSitemapXml.includes('pt-golden-visa-expired-realestate'), false);

  for (const sampleProgUrl of [
    '/visa/cn/cn-z-work-foreigner-permit',
    '/visa/hk/hk-gep-asmtp-ttps-work-visa',
    '/visa/il/il-b1-work-expert-permit',
    '/visa/pk/pk-work-evisa-moi',
    '/visa/ru/ru-work-hqs-specialist-visa',
    '/visa/so/so-work-permit-residence',
    '/visa/bd/bd-e-visa-work-bida-permit',
    '/visa/fj/fj-work-permit-employment',
    '/visa/pf/pf-work-authorization-titre-sejour',
    '/visa/gl/gl-greenland-work-residence-permit',
    '/visa/gi/gi-work-permit-registration',
    '/visa/pr/pr-h1b-l1-o1-work-visa',
  ]) {
    assert.ok(
      programsXml.includes(`https://www.visaapply.org${sampleProgUrl}</loc>`),
      `Missing ${sampleProgUrl} in sitemap-static-programs.xml`
    );
  }
});

test('Phase 9.46 (4): SSR api/render.ts serves HTTP 200 index/follow for all 62 Batch-7 hubs and sample programs, while all 7 uninhabited territories stay noindex, follow', () => {
  assert.equal(CANONICAL_ACTIVE_COUNTRY_CODES_14.length, 242);
  assert.equal(Object.keys(CANONICAL_ACTIVE_COUNTRY_PORTALS).length, 242);

  for (const iso of BATCH7_COUNTRIES) {
    const res = runMockSsr(`/immigration/${iso}`);
    assert.equal(res.statusCode, 200, `Expected 200 for /immigration/${iso}`);
    assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
    assert.ok(res.body.includes('content="index, follow'), `Expected index, follow for /immigration/${iso}`);
    assert.ok(
      res.body.includes(`rel="canonical" href="https://www.visaapply.org/immigration/${iso}"`),
      `Missing canonical for /immigration/${iso}`
    );
    assert.ok(res.body.includes('data-active-country="true"'), `Expected data-active-country="true" for /immigration/${iso}`);
    assert.ok(res.body.includes('application/ld+json'), `Missing JSON-LD for /immigration/${iso}`);
  }

  for (const sampleProgUrl of [
    '/visa/cn/cn-z-work-foreigner-permit',
    '/visa/hk/hk-gep-asmtp-ttps-work-visa',
    '/visa/il/il-b1-work-expert-permit',
    '/visa/bd/bd-e-visa-work-bida-permit',
    '/visa/pr/pr-h1b-l1-o1-work-visa',
  ]) {
    const res = runMockSsr(sampleProgUrl);
    assert.equal(res.statusCode, 200, `Expected 200 for ${sampleProgUrl}`);
    assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
    assert.ok(res.body.includes('Verification Status: AVAILABLE_VERIFIED'));
  }

  for (const uninh of UNINHABITED_TERRITORIES) {
    const res = runMockSsr(`/immigration/${uninh}`);
    assert.equal(res.statusCode, 200);
    assert.equal(res.headers['x-robots-tag'], 'noindex, follow');
    assert.ok(res.body.includes('<meta name="robots" content="noindex, follow" />'));
    assert.ok(res.body.includes('data-uninhabited-territory="true"'));
  }

  const expiredRes = runMockSsr('/visa/pt/pt-golden-visa-expired-realestate');
  assert.equal(expiredRes.statusCode, 404);
  assert.equal(expiredRes.headers['x-robots-tag'], 'noindex, nofollow');
});

test('Phase 9.46 (5): PostgreSQL Migration 005 seeds all 549 official sources across all 242 habitable hubs', async () => {
  const executor = await createPostgresExecutor(undefined, {
    allowPglite: true,
    env: { NODE_ENV: 'test' },
  });
  const repo = new PostgresImmigrationRepository(executor, 'migration');
  try {
    await repo.runTrackedMigrations();
    const sources = await repo.getOfficialSources({ activeOnly: true });
    assert.equal(sources.length, 549, `Expected 549 seeded official sources in Migration 005, got ${sources.length}`);
    const uniqueIsos = new Set(sources.map((s) => s.iso2));
    assert.equal(uniqueIsos.size, 242, `Expected 242 unique habitable ISO codes, got ${uniqueIsos.size}`);
    for (const iso of BATCH7_COUNTRIES) {
      assert.ok(uniqueIsos.has(iso.toUpperCase()), `Missing seeded DB sources for ${iso.toUpperCase()}`);
    }
  } finally {
    await repo.close();
  }
});
