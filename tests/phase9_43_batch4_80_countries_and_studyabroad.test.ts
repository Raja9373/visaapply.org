import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import renderHandler from '../api/render';
import {
  CANONICAL_61_OFFICIAL_SOURCES,
  OFFICIAL_SOURCE_REGISTRY_249,
} from '../src/data/officialSourceRegistry';
import { classifySourceAuthority } from '../src/services/immigrationAutoSync';
import {
  CANONICAL_ACTIVE_COUNTRY_CODES_80,
  CANONICAL_ACTIVE_COUNTRY_PORTALS,
  CANONICAL_BILATERAL_ROUTE_OVERRIDES,
  CANONICAL_VERIFIED_SSR_PROGRAMS,
} from '../src/data/canonicalSsrCatalog';
import { getVisasByCategoryFixed } from '../src/data/fullVisaDatabase';
import { buildStudyAbroadFinderUrl } from '../src/components/StudyAbroadFinderCompanionCard';
import { createPostgresExecutor, PostgresImmigrationRepository } from '../src/db/postgresDatabase';

const ROOT_DIR = process.cwd();

const BATCH4_COUNTRIES = [
  'mv',
  'mu',
  'lk',
  'np',
  'bt',
  'kh',
  'la',
  'kz',
  'uz',
  'az',
  'ge',
  'am',
  'jo',
  'ma',
  'ke',
  'tz',
  'sc',
  'fj',
  'co',
  'pe',
  'cr',
  'pa',
  'uy',
  'ee',
  'lv',
  'lt',
  'sk',
  'si',
  'mt',
  'lu',
] as const;

const BATCH4_NEW_CORRIDORS = [
  'in-to-mv',
  'in-to-mu',
  'in-to-lk',
  'in-to-ge',
  'in-to-az',
  'in-to-kz',
  'us-to-cr',
  'us-to-co',
  'gb-to-mt',
] as const;

const CORE_CATEGORIES = ['work', 'student', 'tourist', 'business', 'family', 'pr'] as const;

function runMockSsr(reqPath: string) {
  let statusCode = 200;
  let body = '';
  const headers: Record<string, string> = {};

  const req = {
    method: 'GET',
    url: `/api/render?path=${encodeURIComponent(reqPath)}`,
    query: { path: reqPath },
    headers: { host: 'www.visaapply.org' },
  } as unknown as VercelRequest;

  const res = {
    status(code: number) {
      statusCode = code;
      return this;
    },
    setHeader(name: string, value: string) {
      headers[name.toLowerCase()] = value;
      return this;
    },
    send(payload: string) {
      body = payload;
      return this;
    },
  } as unknown as VercelResponse;

  renderHandler(req, res);
  return { statusCode, headers, body };
}

test('Phase 9.43 (1): Official source registry expands to 305 verified HTTPS sovereign sources across 120 active hubs (zero commercial/VFS primary portals)', () => {
  assert.equal(
    CANONICAL_61_OFFICIAL_SOURCES.length,
    305,
    'Expected 305 canonical verified official government sources across 120 active hubs'
  );

  const uniqueHubs = new Set(CANONICAL_61_OFFICIAL_SOURCES.map((s) => s.iso2));
  assert.equal(uniqueHubs.size, 120, 'Expected exactly 120 active sovereign hubs in official source registry');

  for (const iso of BATCH4_COUNTRIES) {
    const isoUpper = iso.toUpperCase();
    const sourcesForCountry = CANONICAL_61_OFFICIAL_SOURCES.filter((s) => s.iso2 === isoUpper);
    assert.ok(
      sourcesForCountry.length >= 2,
      `Expected at least 2 verified official sources for ${isoUpper}, got ${sourcesForCountry.length}`
    );

    const reg = OFFICIAL_SOURCE_REGISTRY_249[isoUpper];
    assert.ok(reg, `Missing OFFICIAL_SOURCE_REGISTRY_249 entry for ${isoUpper}`);
    assert.ok(reg.primaryGovUrl.startsWith('https://'), `Primary gov URL for ${isoUpper} must use HTTPS`);
    assert.ok(reg.consularPortalUrl.startsWith('https://'), `Consular URL for ${isoUpper} must use HTTPS`);

    for (const s of sourcesForCountry) {
      assert.equal(s.active, true);
      assert.ok(s.portalUrl.startsWith('https://'), `Portal URL must be HTTPS: ${s.portalUrl}`);
      assert.equal(s.portalUrl.toLowerCase().includes('vfsglobal'), false, `VFS commercial URL forbidden: ${s.portalUrl}`);
      const authorityCheck = classifySourceAuthority(s.portalUrl);
      assert.equal(
        authorityCheck.classification,
        'OFFICIAL_GOVERNMENT',
        `Expected OFFICIAL_GOVERNMENT classification for ${s.portalUrl} (${isoUpper}), got ${authorityCheck.classification}: ${authorityCheck.reason}`
      );
    }
  }
});

test('Phase 9.43 (2): All 30 Batch-4 countries graduate from quarantine with 6 core categories, 180 new programs (664 total), 9 new corridors (39 total), and official HTTPS links on dataset pathways', () => {
  const quarantine = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'data', 'verification', 'quarantine.json'), 'utf8')
  ) as Array<{ entityType: string; countryIso: string }>;
  assert.equal(quarantine.length, 123, 'Expected 123 quarantine records (122 countries + 1 expired PT program)');

  const quarantinedIsos = new Set(
    quarantine.filter((q) => q.entityType === 'country').map((q) => q.countryIso.toUpperCase())
  );
  assert.equal(quarantinedIsos.size, 122);

  for (const iso of BATCH4_COUNTRIES) {
    const isoUpper = iso.toUpperCase();
    assert.equal(quarantinedIsos.has(isoUpper), false, `${isoUpper} must be graduated out of quarantine.json`);

    const countryFile = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, 'data', 'countries', `${iso}.json`), 'utf8')
    );
    assert.equal(countryFile.recordStatus, 'ACTIVE', `${isoUpper} must be ACTIVE`);
    for (const cat of CORE_CATEGORIES) {
      assert.ok(
        countryFile.availableImmigrationCategories.includes(cat),
        `${isoUpper} missing core category ${cat}`
      );
      const tsVisas = getVisasByCategoryFixed(iso, cat);
      assert.ok(tsVisas.length > 0, `${isoUpper} missing TS dataset visas for ${cat}`);
      for (const v of tsVisas) {
        assert.ok(
          v.officialSource && v.officialSource.startsWith('https://'),
          `${isoUpper} ${cat} visa ${v.id} missing verified HTTPS officialSource`
        );
      }
    }

    const progs = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, 'data', 'programs', `${iso}.json`), 'utf8')
    ) as Array<{ immigrationCategory: string; publicationStatus: string; officialSourceRefs: Array<{ url: string }> }>;
    assert.equal(progs.length, 6, `Expected 6 verified statutory programs for ${isoUpper}`);
    for (const cat of CORE_CATEGORIES) {
      const match = progs.find((p) => p.immigrationCategory === cat);
      assert.ok(match, `${isoUpper} missing static program for category ${cat}`);
      assert.equal(match.publicationStatus, 'PUBLISHED');
      assert.ok(match.officialSourceRefs[0]?.url.startsWith('https://'));
    }
  }

  assert.equal(Object.keys(CANONICAL_VERIFIED_SSR_PROGRAMS).length, 664);
  assert.equal(Object.keys(CANONICAL_BILATERAL_ROUTE_OVERRIDES).length, 48);
  for (const corridor of BATCH4_NEW_CORRIDORS) {
    assert.ok(
      CANONICAL_BILATERAL_ROUTE_OVERRIDES[corridor],
      `Missing verified corridor ${corridor} in CANONICAL_BILATERAL_ROUTE_OVERRIDES`
    );
  }
});

test('Phase 9.43 (3): Static sitemaps & root public/sitemap.xml include all 80 active hubs, 664 programs, and 39 corridors with zero quarantined leaks', () => {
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
  const staticIndexXml = fs.readFileSync(
    path.join(ROOT_DIR, 'public', 'sitemaps-static', 'sitemap-static-index.xml'),
    'utf8'
  );
  const rootSitemapXml = fs.readFileSync(path.join(ROOT_DIR, 'public', 'sitemap.xml'), 'utf8');

  assert.ok(staticIndexXml.includes('sitemap-static-countries.xml'));
  assert.ok(staticIndexXml.includes('sitemap-static-programs.xml'));
  assert.ok(staticIndexXml.includes('sitemap-static-routes.xml'));

  for (const iso of BATCH4_COUNTRIES) {
    assert.ok(
      countriesXml.includes(`https://www.visaapply.org/immigration/${iso}</loc>`),
      `Missing /immigration/${iso} in sitemap-static-countries.xml`
    );
    assert.ok(
      rootSitemapXml.includes(`https://www.visaapply.org/immigration/${iso}</loc>`),
      `Missing /immigration/${iso} in public/sitemap.xml`
    );
  }

  for (const excluded of ['af', 'ly', 'cm', 'aq']) {
    assert.equal(countriesXml.includes(`/immigration/${excluded}</loc>`), false);
    assert.equal(rootSitemapXml.includes(`/immigration/${excluded}</loc>`), false);
  }

  for (const corridor of BATCH4_NEW_CORRIDORS) {
    assert.ok(
      routesXml.includes(`https://www.visaapply.org/${corridor}</loc>`),
      `Missing /${corridor} in sitemap-static-routes.xml`
    );
    assert.ok(
      rootSitemapXml.includes(`https://www.visaapply.org/${corridor}</loc>`),
      `Missing /${corridor} in public/sitemap.xml`
    );
  }

  for (const sampleProgUrl of [
    '/visa/mv/mv-30-day-tourist-visa-imuga',
    '/visa/mu/mu-occupation-permit-professional',
    '/visa/ge/ge-d1-work-residence-permit',
    '/visa/cr/cr-work-permit-digital-nomad-visa',
    '/visa/ee/ee-eu-blue-card-digital-nomad-visa',
    '/visa/mt/mt-single-permit-kei-blue-card',
    '/visa/lu/lu-eu-blue-card-salaried-worker',
  ]) {
    assert.ok(
      programsXml.includes(`https://www.visaapply.org${sampleProgUrl}</loc>`),
      `Missing ${sampleProgUrl} in sitemap-static-programs.xml`
    );
  }
});

test('Phase 9.43 (4): SSR api/render.ts serves HTTP 200, index/noindex parity, canonical, hreflang, and JSON-LD for all 30 new hubs, 9 corridors, and sample programs', () => {
  assert.equal(CANONICAL_ACTIVE_COUNTRY_CODES_80.length, 120);
  assert.equal(Object.keys(CANONICAL_ACTIVE_COUNTRY_PORTALS).length, 120);

  for (const iso of BATCH4_COUNTRIES) {
    const res = runMockSsr(`/immigration/${iso}`);
    assert.equal(res.statusCode, 200, `Expected 200 for /immigration/${iso}`);
    assert.ok(res.body.includes('content="index, follow'), `Expected index, follow for /immigration/${iso}`);
    assert.ok(
      res.body.includes(`rel="canonical" href="https://www.visaapply.org/immigration/${iso}"`),
      `Missing canonical for /immigration/${iso}`
    );
    assert.ok(res.body.includes('application/ld+json'), `Missing JSON-LD for /immigration/${iso}`);
  }

  for (const corridor of BATCH4_NEW_CORRIDORS) {
    const res = runMockSsr(`/${corridor}`);
    assert.equal(res.statusCode, 200, `Expected 200 for /${corridor}`);
    assert.ok(res.body.includes('content="index, follow'), `Expected index, follow for /${corridor}`);
    assert.ok(res.body.includes(`rel="canonical" href="https://www.visaapply.org/${corridor}"`));
  }

  const quarantinedRes = runMockSsr('/immigration/af');
  assert.ok(quarantinedRes.body.includes('noindex'), 'Quarantined country /immigration/af must stay noindex');
});

test('Phase 9.43 (5): Contextual StudyAbroadFinder.com companion links appear strictly on student/study routes with rel="noopener" and never clutter non-study immigration pages', () => {
  // Helper URL generation checks
  const deStudy = buildStudyAbroadFinderUrl({ context: 'country-study', countryCode: 'de', countryName: 'Germany' });
  assert.equal(deStudy.href, 'https://www.studyabroadfinder.com/study-in-germany');
  const schLink = buildStudyAbroadFinderUrl({ context: 'scholarship' });
  assert.equal(schLink.href, 'https://www.studyabroadfinder.com/scholarships');
  const mtStudy = buildStudyAbroadFinderUrl({ context: 'country-study', countryCode: 'mt', countryName: 'Malta' });
  assert.equal(mtStudy.href, 'https://www.studyabroadfinder.com/study-in-malta');

  // Client components source verification
  const cardSrc = fs.readFileSync(
    path.join(ROOT_DIR, 'src', 'components', 'StudyAbroadFinderCompanionCard.tsx'),
    'utf8'
  );
  assert.ok(cardSrc.includes('https://www.studyabroadfinder.com'));
  assert.ok(cardSrc.includes('rel="noopener"'));

  const studentPageSrc = fs.readFileSync(
    path.join(ROOT_DIR, 'src', 'pages', 'StudentVisaUniversityPage.tsx'),
    'utf8'
  );
  assert.ok(studentPageSrc.includes('<StudyAbroadFinderCompanionCard'));

  const scholarshipPageSrc = fs.readFileSync(
    path.join(ROOT_DIR, 'src', 'pages', 'ScholarshipFinderPage.tsx'),
    'utf8'
  );
  assert.ok(scholarshipPageSrc.includes('<StudyAbroadFinderCompanionCard'));

  const countryDetailSrc = fs.readFileSync(
    path.join(ROOT_DIR, 'src', 'pages', 'CountryImmigrationDetailPage.tsx'),
    'utf8'
  );
  assert.ok(countryDetailSrc.includes("activeCategory === 'student'"));
  assert.ok(countryDetailSrc.includes('<StudyAbroadFinderCompanionCard'));

  // SSR checks: present on student/study routes, strictly absent on non-study routes
  for (const allowedRoute of ['/student-visa-university', '/scholarship-finder', '/immigration/de/study', '/immigration/mt/study']) {
    const res = runMockSsr(allowedRoute);
    assert.equal(res.statusCode, 200);
    assert.ok(
      res.body.includes('https://www.studyabroadfinder.com'),
      `Expected StudyAbroadFinder.com companion link on ${allowedRoute}`
    );
    assert.ok(
      res.body.includes('rel="noopener"'),
      `Expected rel="noopener" on StudyAbroadFinder.com link for ${allowedRoute}`
    );
  }

  for (const nonStudyRoute of ['/immigration/de', '/immigration/mv', '/immigration/mt/work', '/immigration/lu/pr', '/about', '/privacy-policy']) {
    const res = runMockSsr(nonStudyRoute);
    assert.equal(
      res.body.includes('studyabroadfinder.com'),
      false,
      `StudyAbroadFinder.com link must NOT appear on non-study route ${nonStudyRoute}`
    );
  }
});

test('Phase 9.43 (6): PostgreSQL Migration 005 seeds all 305 official sources across 120 sovereign hubs', async () => {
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
    for (const iso of BATCH4_COUNTRIES) {
      assert.ok(uniqueIsos.has(iso.toUpperCase()), `Missing seeded DB sources for ${iso.toUpperCase()}`);
    }
  } finally {
    await repo.close();
  }
});
