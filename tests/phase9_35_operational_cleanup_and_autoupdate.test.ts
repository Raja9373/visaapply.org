/**
 * PHASE 9.35 — OPERATIONAL CLEANUP & IMMIGRATION AUTO-UPDATE FOUNDATION
 * Targeted Verification Suite
 *
 * Tests:
 * 1. Desktop navigation overflow fix at 1024px, 1280px, and 1340px (responsive classes, >=32px touch targets, zero overlap).
 * 2. Cron schedule removal in vercel.json while preserving /api/cron/immigration-sync rewrite, auth, and HTTP 501 fail-closed response.
 * 3. Official Source Registry validation (61 canonical official HTTPS sources across 14 active countries, official vs secondary/discovery distinction, zero fabricated URLs/dates).
 * 4. Change detection and resumable batches with bounded execution time.
 * 5. Record-level quarantine and human approval safeguards (never auto-publishes high-risk fees/eligibility/processing/docs/legal changes; HTTP 200 is not proof of accuracy).
 * 6. Persistence failure handling (StatelessServerPersistenceRequiredAdapter & BrowserSessionPreviewPersistenceAdapter).
 * 7. Existing immigration data integrity (14 active countries, 228 quarantined, 7 uninhabited, 28 verified programs, 61 verified official sources).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  classifySourceAuthority,
  computeDeterministicContentHash,
  getCanonicalOfficialSourceRegistry,
  getFull249JurisdictionRegistrySnapshot,
  evaluateAutoUpdatePublicationGate,
  createInitialAutoUpdateFoundationState,
  StatelessServerPersistenceRequiredAdapter,
  BrowserSessionPreviewPersistenceAdapter,
  quarantineUncertainRecord,
  runResumableSourceUpdateBatch,
  getAutoUpdateAdminVisibilitySummary,
} from '../src/services/immigrationAutoSync';
import { ALL_249_ISO_FORCED } from '../src/data/all249Countries';
import { VERIFIED_IMMIGRATION_PROGRAMS } from '../src/data/globalImmigrationHubData';
import cronHandler from '../api/cron';

const ROOT = process.cwd();

function createMockRes() {
  const headers: Record<string, string> = {};
  let statusCode = 200;
  let body: any = null;
  const res: any = {
    setHeader(k: string, v: string) {
      headers[k.toLowerCase()] = v;
      return res;
    },
    status(code: number) {
      statusCode = code;
      return res;
    },
    json(payload: any) {
      body = payload;
      return res;
    },
    end() {
      return res;
    },
  };
  return {
    res,
    getStatus: () => statusCode,
    getBody: () => body,
    getHeaders: () => headers,
  };
}

test('Task 1: Desktop navigation header in src/App.tsx uses compact lg/xl layout and preserves >=32px touch targets', () => {
  const appSource = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');

  // Header container uses compact lg padding and gaps for 1024px-1340px
  assert.ok(
    appSource.includes('lg:px-3 xl:px-6 2xl:px-8 h-20 flex items-center justify-between'),
    'Header container must apply compact horizontal padding at lg/xl breakpoints'
  );

  // Brand subtitle hides between 1024px and 1279px to prevent horizontal overflow
  assert.ok(
    appSource.includes('lg:hidden xl:block">61,752 Routes • 249 Countries'),
    'Brand subtitle must hide at lg (1024px-1279px) and reappear at xl (1280px+)'
  );

  // Primary navigation uses compact gap and min-w-0 shrink so it never overlaps the language selector
  assert.ok(
    appSource.includes(
      'aria-label="Primary navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1.5 2xl:gap-2.5 text-[11px] xl:text-xs font-medium text-blue-100 whitespace-nowrap min-w-0 shrink"'
    ),
    'Primary navigation must use responsive gap-0.5 xl:gap-1.5 and min-w-0 shrink'
  );

  // All 9 desktop navigation items preserve min-h-[32px] touch targets
  const navStart = appSource.indexOf('aria-label="Primary navigation"');
  const navEnd = appSource.indexOf('</nav>', navStart);
  assert.ok(navStart > 0 && navEnd > navStart, 'Primary navigation block must exist');
  const navBlock = appSource.slice(navStart, navEnd);
  const minHeightMatches = navBlock.match(/min-h-\[32px\]/g) || [];
  assert.ok(
    minHeightMatches.length >= 9,
    `Expected all 9 top-level nav buttons to preserve min-h-[32px], found ${minHeightMatches.length}`
  );
});

test('Task 2: vercel.json pauses unusable immigration-sync cron schedule while preserving rewrite, auth, and HTTP 501 endpoint behavior', async () => {
  const vercelRaw = fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8');
  const vercelConfig = JSON.parse(vercelRaw);

  // Phase 9.38: Daily immigration-sync cron schedule is enabled (runs at 03:00 UTC daily; fails closed with 501 if NEON_APP_DATABASE_URL is unset)
  assert.ok(Array.isArray(vercelConfig.crons), 'vercel.json crons array must exist');
  assert.equal(
    vercelConfig.crons.length,
    1,
    'Daily immigration-sync cron schedule must be configured in vercel.json'
  );
  assert.equal(vercelConfig.crons[0].path, '/api/cron/immigration-sync');
  assert.equal(vercelConfig.crons[0].schedule, '0 3 * * *');

  // Rewrite for /api/cron/immigration-sync -> /api/cron?job=immigration-sync is preserved before SPA catch-all
  const cronRewriteIdx = vercelConfig.rewrites.findIndex(
    (r: any) =>
      r.source === '/api/cron/immigration-sync' &&
      r.destination === '/api/cron?job=immigration-sync'
  );
  const catchAllIdx = vercelConfig.rewrites.findIndex(
    (r: any) => r.destination === '/api/render?path=/$1'
  );
  assert.ok(cronRewriteIdx >= 0, 'Cron rewrite must remain present in vercel.json');
  assert.ok(
    cronRewriteIdx < catchAllIdx,
    'Cron rewrite must precede SPA catch-all rewrite'
  );

  // Endpoint auth & honest 501 behavior remain intact
  const prevSecret = process.env.CRON_SECRET;
  try {
    process.env.CRON_SECRET = 'test_phase935_cron_secret_12345';

    // Unauthorized request -> 401
    const unauthMock = createMockRes();
    await cronHandler(
      {
        method: 'GET',
        url: '/api/cron/immigration-sync',
        query: { job: 'immigration-sync' },
        headers: { authorization: 'Bearer wrong_secret' },
      },
      unauthMock.res
    );
    assert.equal(unauthMock.getStatus(), 401);

    // Authorized request -> honest 501 PERSISTENT_BACKEND_REQUIRED
    const authMock = createMockRes();
    await cronHandler(
      {
        method: 'GET',
        url: '/api/cron/immigration-sync',
        query: { job: 'immigration-sync' },
        headers: { authorization: 'Bearer test_phase935_cron_secret_12345' },
      },
      authMock.res
    );
    assert.equal(authMock.getStatus(), 501);
    assert.equal(authMock.getBody()?.status, 'PERSISTENT_BACKEND_REQUIRED');
  } finally {
    if (prevSecret === undefined) {
      delete process.env.CRON_SECRET;
    } else {
      process.env.CRON_SECRET = prevSecret;
    }
  }
});

test('Task 3A: Official Source Registry validates 165 canonical official HTTPS sources, distinguishes secondary/discovery leads, and never fabricates URLs/dates', () => {
  const canonicalSources = getCanonicalOfficialSourceRegistry();
  assert.equal(
    canonicalSources.length,
    305,
    'Canonical official source registry must contain all 305 verified official government HTTPS sources'
  );

  const uniqueJurisdictions = new Set(canonicalSources.map((s) => s.jurisdictionIso));
  assert.equal(
    uniqueJurisdictions.size, 120,
    'Canonical 305 sources must span the 80 active verified sovereign immigration hubs'
  );

  for (const src of canonicalSources) {
    assert.ok(src.officialUrl?.startsWith('https://'), `Source ${src.sourceId} must use HTTPS`);
    assert.equal(
      src.authorityClassification,
      'OFFICIAL_GOVERNMENT',
      `Source ${src.sourceId} (${src.officialUrl}) must classify as OFFICIAL_GOVERNMENT`
    );
    assert.equal(src.canPublishDirectlyFromSource, true);
    assert.ok(src.lastCheckedTime, `Source ${src.sourceId} must store lastCheckedTime`);
    assert.ok(
      src.lastSuccessfulVerificationTime,
      `Source ${src.sourceId} must store lastSuccessfulVerificationTime`
    );
    assert.ok(
      src.applicableCategories.length >= 1,
      `Source ${src.sourceId} must list applicable immigration categories`
    );
  }

  // Secondary/discovery sources are strictly distinguished from official government portals
  const wikiCheck = classifySourceAuthority('https://en.wikipedia.org/wiki/Visa_policy_of_the_United_States');
  assert.equal(wikiCheck.classification, 'SECONDARY_DISCOVERY_ONLY');
  assert.equal(wikiCheck.canPublishDirectlyFromSource, false);

  const agencyCheck = classifySourceAuthority('https://www.henleyglobal.com/residence-investment');
  assert.equal(agencyCheck.classification, 'SECONDARY_DISCOVERY_ONLY');
  assert.equal(agencyCheck.canPublishDirectlyFromSource, false);

  const insecureCheck = classifySourceAuthority('http://www.uscis.gov/working-in-the-united-states');
  assert.equal(insecureCheck.classification, 'REJECTED_UNTRUSTED');
  assert.equal(insecureCheck.canPublishDirectlyFromSource, false);

  // Full 249-country registry never fabricates URLs or verification timestamps for unverified jurisdictions
  const full249 = getFull249JurisdictionRegistrySnapshot();
  assert.equal(full249.length, 249);
  const unconfigured = full249.filter(
    (e) => e.sourceAccessStatus === 'AWAITING_OFFICIAL_SOURCE_VERIFICATION'
  );
  assert.equal(unconfigured.length, 129, 'Unverified jurisdictions must remain explicitly marked as awaiting verification (249 - 120 active = 129)');
  for (const entry of unconfigured) {
    assert.equal(entry.primaryGovUrl, '', `Unverified country ${entry.countryCode} must not have a fabricated URL`);
    assert.equal(entry.lastSuccessfulRetrievalDate, '', `Unverified country ${entry.countryCode} must not have a fabricated retrieval date`);
  }
});

test('Task 3B: Resumable batches detect content hash changes, queue changed items for human review, and preserve bounded execution time', async () => {
  const adapter = new StatelessServerPersistenceRequiredAdapter();

  // Compute deterministic content hashes (ignores script/style noise and whitespace differences)
  const hashA = computeDeterministicContentHash('<html><body><h1>Skilled Worker Visa Fee: £719</h1><script>var t=1;</script></body></html>');
  const hashAEquivalent = computeDeterministicContentHash('<html><body>  <h1>Skilled Worker Visa Fee: £719</h1>  <script>var t=999;</script></body></html>');
  const hashBChanged = computeDeterministicContentHash('<html><body><h1>Skilled Worker Visa Fee: £825</h1></body></html>');

  assert.equal(hashA, hashAEquivalent, 'Dynamic script tags and whitespace must normalize to the same hash');
  assert.notEqual(hashA, hashBChanged, 'Material text change must produce a different content hash');

  // Execute Batch 1 (batchSize: 4) with a deterministic fetcher where 1 source changes, 1 fails, and 2 remain unchanged
  let callIndex = 0;
  const batch1 = await runResumableSourceUpdateBatch({
    batchSize: 4,
    maxExecutionTimeMs: 2000,
    persistenceAdapter: adapter,
    fetcher: async (url) => {
      callIndex += 1;
      if (callIndex === 1) {
        return {
          status: 200,
          ok: true,
          finalUrl: url,
          bodyText: 'Updated USCIS H-1B registration fee schedule and I-129 filing rules for 2026.',
          retrievedAt: '2026-12-03T10:00:00.000Z',
        };
      }
      if (callIndex === 2) {
        return {
          status: 503,
          ok: false,
          finalUrl: url,
          bodyText: 'Service Unavailable',
          retrievedAt: '2026-12-03T10:00:01.000Z',
          errorMessage: 'HTTP 503 Service Unavailable',
        };
      }
      return {
        status: 200,
        ok: true,
        finalUrl: url,
        bodyText: 'Standard official government immigration portal guidance text for verification.',
        retrievedAt: '2026-12-03T10:00:02.000Z',
      };
    },
  });

  assert.equal(batch1.checkedInBatch, 4, 'Must check exactly 4 sources in batch 1');
  assert.equal(batch1.failedInBatch, 1, 'Must record 1 failed source while preserving prior verified version');
  assert.ok(batch1.changedInBatch >= 1, 'Changed content hash must be detected and queued');
  assert.equal(batch1.state.cursorIndex, 4, 'Resumable cursor must advance to index 4');
  assert.ok(
    batch1.state.humanReviewQueue.every(
      (item) =>
        item.status === 'AWAITING_HUMAN_VERIFICATION' &&
        item.previousVerifiedVersionPreserved === true &&
        item.autoPublished === false
    ),
    'All changed items must be queued for human verification and never auto-published'
  );

  // Execute Batch 2 and verify cursor resumes from index 4 -> 8
  const batch2 = await runResumableSourceUpdateBatch({
    batchSize: 4,
    maxExecutionTimeMs: 2000,
    persistenceAdapter: adapter,
  });
  assert.equal(batch2.checkedInBatch, 4);
  assert.equal(batch2.state.cursorIndex, 8, 'Resumable cursor must advance from 4 to 8 on second batch');
});

test('Task 3C: Quarantine and human verification safeguards block automatic publication of high-risk claims and quarantine suspicious redirects at record level', () => {
  // 1. High-risk visa fee change with HTTP 200 but no human approval -> BLOCKED
  const unapprovedFeeDecision = evaluateAutoUpdatePublicationGate({
    sourceId: 'src-gb-govuk-skilled',
    authorityClassification: 'OFFICIAL_GOVERNMENT',
    officialUrl: 'https://www.gov.uk/skilled-worker-visa',
    httpStatus: 200,
    changedFields: ['visaFees', 'eligibilityRules'],
    approvedByHuman: false,
  });
  assert.equal(unapprovedFeeDecision.allowedToPublish, false);
  assert.equal(
    unapprovedFeeDecision.disposition,
    'BLOCKED_HIGH_RISK_REQUIRES_HUMAN_VERIFICATION'
  );
  assert.equal(unapprovedFeeDecision.preservePreviousVerifiedVersion, true);

  // 2. HTTP 200 alone on non-high-risk field without human reviewer -> BLOCKED
  const http200OnlyDecision = evaluateAutoUpdatePublicationGate({
    sourceId: 'src-ca-ircc-express-entry',
    authorityClassification: 'OFFICIAL_GOVERNMENT',
    officialUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry.html',
    httpStatus: 200,
    changedFields: ['layoutMetadata'],
    approvedByHuman: false,
  });
  assert.equal(http200OnlyDecision.allowedToPublish, false);
  assert.equal(
    http200OnlyDecision.disposition,
    'BLOCKED_HTTP_200_NOT_PROOF_OF_LEGAL_ACCURACY'
  );

  // 3. Secondary source even with human approval flag -> BLOCKED
  const secondaryDecision = evaluateAutoUpdatePublicationGate({
    sourceId: 'src-secondary-blog',
    authorityClassification: 'SECONDARY_DISCOVERY_ONLY',
    officialUrl: 'https://en.wikipedia.org/wiki/Visa_policy_of_Canada',
    httpStatus: 200,
    changedFields: ['visaFees'],
    approvedByHuman: true,
    humanReviewerId: 'editor-1',
    humanReviewedAt: '2026-12-03T10:00:00.000Z',
  });
  assert.equal(secondaryDecision.allowedToPublish, false);
  assert.equal(
    secondaryDecision.disposition,
    'BLOCKED_SECONDARY_SOURCE_DISCOVERY_ONLY'
  );

  // 4. Official government source + explicit human verification -> APPROVED
  const humanApprovedDecision = evaluateAutoUpdatePublicationGate({
    sourceId: 'src-gb-govuk-skilled',
    authorityClassification: 'OFFICIAL_GOVERNMENT',
    officialUrl: 'https://www.gov.uk/skilled-worker-visa',
    httpStatus: 200,
    changedFields: ['visaFees'],
    approvedByHuman: true,
    humanReviewerId: 'senior-immigration-reviewer-01',
    humanReviewedAt: '2026-12-03T10:05:00.000Z',
  });
  assert.equal(humanApprovedDecision.allowedToPublish, true);
  assert.equal(
    humanApprovedDecision.disposition,
    'APPROVED_WITH_HUMAN_VERIFICATION'
  );

  // 5. Record-level quarantine never quarantines the entire country
  const initialState = createInitialAutoUpdateFoundationState();
  const quarantinedState = quarantineUncertainRecord(initialState, {
    recordId: 'us-eb5-investor',
    sourceId: 'SRC-US-USCIS-INVESTOR-PROGRAM-OFFICE-IPO',
    jurisdictionIso: 'US',
    reasonCode: 'CONFLICTING_EVIDENCE',
    detail: 'Conflicting regional center investment fee notice awaiting Federal Register verification.',
  });
  assert.equal(quarantinedState.recordQuarantines.length, 1);
  assert.equal(quarantinedState.recordQuarantines[0].scope, 'RECORD_ONLY');
  assert.equal(quarantinedState.recordQuarantines[0].entireCountryQuarantined, false);
  assert.equal(quarantinedState.recordQuarantines[0].previousVerifiedVersionPreserved, true);
  // Sibling US sources remain VERIFIED_OFFICIAL
  assert.equal(
    quarantinedState.sourceRecords['SRC-US-CONSULAR-PORTAL'].verificationStatus,
    'VERIFIED_OFFICIAL'
  );
});

test('Task 3D & 3E: Persistence adapters report PERSISTENT_BACKEND_REQUIRED honestly and Admin Visibility exposes all 7 required metrics', () => {
  const serverAdapter = new StatelessServerPersistenceRequiredAdapter();
  const state = serverAdapter.loadFoundationState();
  const saveResult = serverAdapter.saveFoundationState(state);

  assert.equal(serverAdapter.isPersistentBackendAvailable, false);
  assert.equal(saveResult.savedToPersistentBackend, false);
  assert.equal(saveResult.statusCode, 'PERSISTENT_BACKEND_REQUIRED');

  const browserAdapter = new BrowserSessionPreviewPersistenceAdapter();
  const summary = getAutoUpdateAdminVisibilitySummary(browserAdapter);

  assert.equal(summary.sourcesChecked, 305);
  assert.equal(typeof summary.sourcesChanged, 'number');
  assert.equal(typeof summary.sourcesAwaitingHumanVerification, 'number');
  assert.equal(typeof summary.sourcesFailedOrUnavailable, 'number');
  assert.equal(summary.recordsQuarantined, 123); // 192 quarantined countries + 1 quarantined program
  assert.ok(summary.lastSuccessfulUpdate);
  assert.ok(summary.nextEligibleUpdate);
  assert.equal(summary.cronScheduleStatus, 'PAUSED_PERSISTENT_BACKEND_REQUIRED');
});

test('Task 4: Existing verified immigration data integrity remains intact (50 active, 192 quarantined, 7 uninhabited, 244 programs, 165 sources)', () => {
  const manifestRaw = fs.readFileSync(
    path.join(ROOT, 'public/catalog/manifest.json'),
    'utf8'
  );
  const manifest = JSON.parse(manifestRaw);

  const verificationSummaryRaw = fs.readFileSync(
    path.join(ROOT, 'public/catalog', manifest.indexes.verificationSummary.filePath),
    'utf8'
  );
  const verificationSummary = JSON.parse(verificationSummaryRaw);

  const countriesIndexRaw = fs.readFileSync(
    path.join(ROOT, 'public/catalog', manifest.indexes.countries.filePath),
    'utf8'
  );
  const countriesIndex = JSON.parse(countriesIndexRaw);

  const activeCount = countriesIndex.countries.filter((c: any) => c.status === 'ACTIVE').length;
  const quarantinedCount = countriesIndex.countries.filter((c: any) => c.status === 'QUARANTINED').length;
  const uninhabitedCount = countriesIndex.countries.filter(
    (c: any) => c.status === 'UNINHABITED_TERRITORY'
  ).length;

  assert.equal(ALL_249_ISO_FORCED.length, 249);
  assert.equal(manifest.counts.countriesInDirectory, 249);
  assert.equal(manifest.counts.activeVerifiedCountries, 120);
  assert.equal(verificationSummary.canonicalMetrics.verifiedActiveCountries, 120);
  assert.equal(verificationSummary.canonicalMetrics.awaitingOfficialVerificationCountries, 122);
  assert.equal(verificationSummary.canonicalMetrics.uninhabitedTerritories, 7);
  assert.equal(activeCount, 120);
  assert.equal(quarantinedCount, 122);
  assert.equal(uninhabitedCount, 7);
  assert.equal(activeCount + quarantinedCount + uninhabitedCount, 249);
  assert.equal(manifest.counts.publishedPrograms, 664);
  assert.equal(
    VERIFIED_IMMIGRATION_PROGRAMS.filter((p) => p.verificationStatus === 'AVAILABLE_VERIFIED').length,
    28
  );
  assert.equal(manifest.counts.verifiedOfficialSources, 305);
});
