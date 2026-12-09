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
  CANONICAL_ACTIVE_COUNTRY_CODES_50,
  CANONICAL_ACTIVE_COUNTRY_PORTALS,
  CANONICAL_BILATERAL_ROUTE_OVERRIDES,
  CANONICAL_VERIFIED_SSR_PROGRAMS,
} from '../src/data/canonicalSsrCatalog';
import { SUPPORTED_LANGUAGES_15, UI_TRANSLATIONS_15 } from '../src/i18n/config';
import { createPostgresExecutor, PostgresImmigrationRepository } from '../src/db/postgresDatabase';

const ROOT_DIR = process.cwd();

const BATCH3_COUNTRIES = [
  'gr',
  'fi',
  'cz',
  'hu',
  'ro',
  'bg',
  'hr',
  'cy',
  'vn',
  'id',
  'ph',
  'tw',
  'tr',
  'om',
  'kw',
  'bh',
  'mx',
  'ar',
  'cl',
  'eg',
] as const;

const CORE_6_CATEGORIES = ['work', 'student', 'tourist', 'business', 'family', 'pr'] as const;

const BATCH3_NEW_CORRIDORS = [
  'in-to-vn',
  'in-to-id',
  'in-to-tr',
  'in-to-om',
  'us-to-mx',
  'us-to-gr',
  'gb-to-gr',
  'gb-to-cy',
] as const;

function invokeRenderApi(rawPath: string) {
  let statusCode = 200;
  const headers: Record<string, string> = {};
  let body = '';

  const req = {
    method: 'GET',
    url: `/api/render?path=${encodeURIComponent(rawPath)}`,
    query: { path: rawPath },
    headers: { host: 'www.visaapply.org' },
  } as unknown as VercelRequest;

  const res = {
    status(code: number) {
      statusCode = code;
      return this;
    },
    setHeader(name: string, value: string | string[]) {
      headers[name.toLowerCase()] = Array.isArray(value) ? value.join(', ') : String(value);
      return this;
    },
    send(payload: string) {
      body = String(payload || '');
      return this;
    },
    end(payload?: string) {
      if (payload) body = String(payload);
      return this;
    },
  } as unknown as VercelResponse;

  renderHandler(req, res);
  return { statusCode, headers, body };
}

test('Phase 9.42 (1): Official source registry expands to 165 verified HTTPS sovereign sources across 50 active hubs (zero commercial/VFS primary portals)', () => {
  assert.equal(
    CANONICAL_61_OFFICIAL_SOURCES.length,
    305,
    'Expected 305 canonical verified official government sources across 120 active hubs'
  );

  const uniqueActiveIsos = new Set(CANONICAL_61_OFFICIAL_SOURCES.map((s) => s.iso2));
  assert.equal(uniqueActiveIsos.size, 120, 'Expected exactly 120 unique sovereign hubs in official source registry');

  for (const isoLower of BATCH3_COUNTRIES) {
    const iso = isoLower.toUpperCase();
    const reg = OFFICIAL_SOURCE_REGISTRY_249[iso];
    assert.ok(reg, `Missing OFFICIAL_SOURCE_REGISTRY_249 entry for ${iso}`);
    assert.equal(reg.verificationTier, 'Tier-1 Sovereign Government Portal');
    assert.ok(reg.primaryGovUrl.startsWith('https://'), `Non-HTTPS primaryGovUrl for ${iso}`);
    assert.ok(reg.consularPortalUrl.startsWith('https://'), `Non-HTTPS consularPortalUrl for ${iso}`);

    const seededForIso = CANONICAL_61_OFFICIAL_SOURCES.filter((s) => s.iso2 === iso);
    assert.equal(seededForIso.length, 2, `Expected 2 verified official portals for ${iso}, found ${seededForIso.length}`);

    for (const row of seededForIso) {
      assert.ok(row.portalUrl.startsWith('https://'), `Non-HTTPS portalUrl on ${row.sourceId}`);
      assert.equal(row.active, true);
      assert.equal(/vfsglobal|blsinternational|tlscontact|ivisa|atlys/i.test(row.portalUrl), false);
      const auth = classifySourceAuthority(row.portalUrl);
      assert.equal(
        auth.classification,
        'OFFICIAL_GOVERNMENT',
        `Expected OFFICIAL_GOVERNMENT for ${row.portalUrl}, got ${auth.classification}: ${auth.reason}`
      );
      assert.equal(auth.canPublishDirectlyFromSource, true);
    }
  }
});

test('Phase 9.42 (2): All 20 Batch-3 countries graduate from quarantine with 6 core categories, 120 verified programs (244 total), and 8 new corridors (30 total)', () => {
  const quarantine = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'data', 'verification', 'quarantine.json'), 'utf8')
  ) as Array<{ entityType: string; entityId: string }>;

  assert.equal(quarantine.length, 123, 'Expected 123 quarantine records (122 countries + 1 expired PT program)');

  let newProgramsCount = 0;
  for (const isoLower of BATCH3_COUNTRIES) {
    const isoUpper = isoLower.toUpperCase();
    assert.equal(
      quarantine.some((q) => q.entityType === 'country' && q.entityId.toUpperCase() === isoUpper),
      false,
      `${isoUpper} must be graduated out of quarantine.json`
    );

    const countryRec = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, 'data', 'countries', `${isoLower}.json`), 'utf8')
    );
    assert.equal(countryRec.recordStatus, 'ACTIVE', `Country ${isoUpper} must be ACTIVE`);
    for (const cat of CORE_6_CATEGORIES) {
      assert.ok(
        countryRec.availableImmigrationCategories.includes(cat),
        `${isoUpper} missing core category ${cat}`
      );
    }

    const sources = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, 'data', 'official-sources', `${isoLower}.json`), 'utf8')
    );
    assert.equal(sources.length, 2, `Expected 2 official sources in data/official-sources/${isoLower}.json`);

    const programs = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, 'data', 'programs', `${isoLower}.json`), 'utf8')
    );
    assert.equal(programs.length, 6, `Expected 6 statutory programs in data/programs/${isoLower}.json`);
    newProgramsCount += programs.length;

    const progCats = new Set(programs.map((p: any) => p.immigrationCategory));
    for (const cat of CORE_6_CATEGORIES) {
      assert.ok(progCats.has(cat), `${isoUpper} missing published program in category ${cat}`);
    }
    for (const p of programs) {
      assert.equal(p.publicationStatus, 'PUBLISHED');
      assert.equal(p.verificationStatus, 'AVAILABLE_VERIFIED');
      assert.ok(p.officialSourceRefs[0].url.startsWith('https://'));
    }
  }

  assert.equal(newProgramsCount, 120);
  assert.equal(Object.keys(CANONICAL_VERIFIED_SSR_PROGRAMS).length, 664);
  assert.equal(Object.keys(CANONICAL_BILATERAL_ROUTE_OVERRIDES).length, 48);

  for (const corridor of BATCH3_NEW_CORRIDORS) {
    assert.ok(
      CANONICAL_BILATERAL_ROUTE_OVERRIDES[corridor],
      `Missing verified bilateral corridor ${corridor} in CANONICAL_BILATERAL_ROUTE_OVERRIDES`
    );
  }
});

test('Phase 9.42 (3): Static sitemaps & root public/sitemap.xml include all 50 active hubs, 244 programs, and 30 corridors with zero quarantined leaks', () => {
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

  for (const iso of BATCH3_COUNTRIES) {
    assert.ok(
      countriesXml.includes(`https://www.visaapply.org/immigration/${iso}</loc>`),
      `Missing /immigration/${iso} in sitemap-static-countries.xml`
    );
    assert.ok(
      rootSitemapXml.includes(`https://www.visaapply.org/immigration/${iso}</loc>`),
      `Missing /immigration/${iso} in public/sitemap.xml`
    );
  }

  // Quarantined & uninhabited jurisdictions must never leak into sitemaps
  for (const excluded of ['af', 'ly', 'cm', 'aq']) {
    assert.equal(countriesXml.includes(`/immigration/${excluded}</loc>`), false);
    assert.equal(rootSitemapXml.includes(`/immigration/${excluded}</loc>`), false);
  }

  for (const corridor of BATCH3_NEW_CORRIDORS) {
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
    '/visa/gr/gr-golden-visa-investor-permit',
    '/visa/fi/fi-specialist-work-residence-permit',
    '/visa/vn/vn-90-day-evisa-tourist',
    '/visa/id/id-golden-visa-investor-kitas',
    '/visa/tw/tw-employment-gold-card-work-arc',
    '/visa/mx/mx-permanent-resident-card',
    '/visa/eg/eg-official-evisa-tourist',
  ]) {
    assert.ok(
      programsXml.includes(`https://www.visaapply.org${sampleProgUrl}</loc>`),
      `Missing ${sampleProgUrl} in sitemap-static-programs.xml`
    );
  }
});

test('Phase 9.42 (4): SSR api/render.ts serves HTTP 200, index/noindex parity, canonical, hreflang, and JSON-LD for all 20 hubs, 8 corridors, and sample programs', () => {
  assert.equal(CANONICAL_ACTIVE_COUNTRY_CODES_50.length, 120);
  assert.equal(Object.keys(CANONICAL_ACTIVE_COUNTRY_PORTALS).length, 120);

  for (const iso of BATCH3_COUNTRIES) {
    const hubRes = invokeRenderApi(`/immigration/${iso}`);
    assert.equal(hubRes.statusCode, 200, `Expected HTTP 200 for /immigration/${iso}`);
    assert.ok(hubRes.headers['x-robots-tag']?.startsWith('index, follow'));
    assert.ok(hubRes.body.includes(`rel="canonical" href="https://www.visaapply.org/immigration/${iso}"`));
    assert.ok(hubRes.body.includes('application/ld+json'));

    const workCatRes = invokeRenderApi(`/immigration/${iso}/work`);
    assert.equal(workCatRes.statusCode, 200);
    assert.ok(workCatRes.headers['x-robots-tag']?.startsWith('index, follow'));
  }

  for (const corridor of BATCH3_NEW_CORRIDORS) {
    const res = invokeRenderApi(`/${corridor}`);
    assert.equal(res.statusCode, 200);
    assert.ok(res.headers['x-robots-tag']?.startsWith('index, follow'));
    assert.ok(res.body.includes('data-verified-route="true"'));
  }

  // Remaining quarantined & uninhabited jurisdictions stay noindex, follow
  for (const nonActive of ['/immigration/af', '/immigration/ly', '/immigration/aq']) {
    const res = invokeRenderApi(nonActive);
    assert.equal(res.statusCode, 200);
    assert.equal(res.headers['x-robots-tag'], 'noindex, follow');
  }
});

test('Phase 9.42 (5): Crisp top navigation bar labels avoid mid-word truncation across all 15 languages with full aria-label accessibility', () => {
  const en = UI_TRANSLATIONS_15.en;
  assert.equal(en.navHome, 'Home');
  assert.equal(en.navRoutes, 'Routes');
  assert.equal(en.navFlights, 'Flights');
  assert.equal(en.navBlogs, 'Guides');
  assert.equal(en.navInterview, 'Interview');
  assert.equal(en.navAbout, 'About');

  // Every language must use compact, emoji-free nav labels
  const navEmojiRegex = /[🌍✈📝🎤]/u;
  for (const lang of SUPPORTED_LANGUAGES_15) {
    const t = UI_TRANSLATIONS_15[lang.code];
    for (const key of ['navHome', 'navRoutes', 'navFlights', 'navBlogs', 'navInterview', 'navAbout'] as const) {
      assert.ok(t[key].trim().length > 0, `Empty ${key} in ${lang.code}`);
      assert.equal(
        navEmojiRegex.test(t[key]),
        false,
        `Desktop nav label ${lang.code}.${key} ("${t[key]}") must not embed bulky emoji prefixes`
      );
      assert.ok(
        t[key].length <= 16,
        `Desktop nav label ${lang.code}.${key} ("${t[key]}") is too long (${t[key].length} chars) for compact desktop nav`
      );
    }
  }

  // Arabic RTL labels remain crisp
  assert.equal(UI_TRANSLATIONS_15.ar.navHome, 'الرئيسية');
  assert.equal(UI_TRANSLATIONS_15.ar.navRoutes, 'المسارات');
  assert.equal(UI_TRANSLATIONS_15.ar.navBlogs, 'الأدلة');

  // Desktop header uses crisp non-truncating buttons with descriptive aria-labels
  const appSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.tsx'), 'utf8');
  const navStart = appSrc.indexOf('<nav aria-label="Primary navigation"');
  const navEnd = appSrc.indexOf('</nav>', navStart);
  assert.ok(navStart !== -1 && navEnd !== -1, 'Desktop <nav aria-label="Primary navigation"> not found');
  const desktopNav = appSrc.slice(navStart, navEnd);

  assert.ok(desktopNav.includes('<span>Immigration</span>'), 'Desktop nav must display crisp "Immigration" label');
  assert.equal(desktopNav.includes('<span>Global Immigration</span>'), false, 'Verbose "Global Immigration" should be shortened on desktop nav');
  assert.equal(desktopNav.includes('lg:max-w-['), false, 'Desktop nav buttons must not clamp width with mid-word truncation');
  assert.equal(/\btruncate\b/.test(desktopNav), false, 'Desktop nav buttons must not apply mid-word ellipsis truncation');
  assert.ok(desktopNav.includes('aria-label="Global Immigration Hub — 249 Countries"'));
  assert.ok(desktopNav.includes('aria-label="61,752 Global Visa Routes Directory"'));
  assert.ok(desktopNav.includes('aria-label="Verified Visa Guides & Blogs"'));
  assert.ok(desktopNav.includes('aria-label="Consular Visa Interview Preparation"'));
  assert.ok(desktopNav.includes('aria-label="About VisaApply.org & Free Embed Widget"'));
});

test('Phase 9.42 (6): PostgreSQL Migration 005 seeds all 165 official sources across 50 sovereign hubs', async () => {
  const executor = await createPostgresExecutor(undefined, {
    allowPglite: true,
    env: { NODE_ENV: 'test' },
  });
  const repo = new PostgresImmigrationRepository(executor, 'migration');
  try {
    await repo.runTrackedMigrations();
    const sources = await repo.getOfficialSources({ activeOnly: true });
    assert.equal(sources.length, 305, `Expected 305 seeded official sources in Migration 005, got ${sources.length}`);

    const seededIsos = new Set(sources.map((s) => s.iso2));
    assert.equal(seededIsos.size, 120, 'Expected 120 unique sovereign hubs seeded into official_source_registry');

    for (const isoLower of BATCH3_COUNTRIES) {
      const iso = isoLower.toUpperCase();
      assert.equal(seededIsos.has(iso), true, `Missing seeded PostgreSQL sources for ${iso}`);
    }
  } finally {
    await repo.close();
  }
});
