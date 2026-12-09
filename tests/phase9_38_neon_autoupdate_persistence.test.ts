import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  POSTGRES_MIGRATIONS,
  PostgresImmigrationRepository,
  createPostgresExecutor
} from '../src/db/postgresDatabase.ts';
import {
  PostgresCheckpointStore,
  PostgresJobLockStore
} from '../src/utils/automationPipeline.ts';
import { createCronHandler } from '../api/cron.ts';
import { createAdminHandler } from '../api/admin.ts';
import {
  resetRevokedAdminSessions,
  extractAdminAuthFromRequest
} from '../src/utils/authSecurity.ts';
import { InMemoryRateLimitStore } from '../src/utils/securityHardening.ts';
import {
  computeDeterministicContentHash,
  fetchLiveSourceMonitoringState
} from '../src/services/immigrationAutoSync.ts';

const ROOT = process.cwd();

function createMockRes() {
  let statusCode = 200;
  let body: any = undefined;
  const headers: Record<string, string | string[]> = {};

  const res: any = {
    setHeader(key: string, value: string | string[]) {
      headers[key.toLowerCase()] = value;
      return res;
    },
    getHeader(key: string) {
      return headers[key.toLowerCase()];
    },
    status(code: number) {
      statusCode = code;
      return res;
    },
    json(payload: any) {
      body = payload;
      return res;
    },
    end(payload?: any) {
      if (payload !== undefined) body = payload;
      return res;
    }
  };

  return {
    res,
    getStatus: () => statusCode,
    getBody: () => body,
    getHeaders: () => headers
  };
}

function extractCookieHeader(setCookieHeader: string | string[] | undefined): string {
  const list = Array.isArray(setCookieHeader)
    ? setCookieHeader
    : setCookieHeader
      ? [setCookieHeader]
      : [];
  return list.map((c) => c.split(';')[0]).join('; ');
}

async function createMigratedPgliteRepo() {
  const executor = await createPostgresExecutor(undefined, {
    allowPglite: true,
    env: { NODE_ENV: 'test' }
  });
  const repo = new PostgresImmigrationRepository(executor, 'migration');
  await repo.runTrackedMigrations();
  return { executor, repo };
}

test('Phase 9.38 — 1: Migration 005 applies idempotently and seeds all 125 verified official sources', async () => {
  const executor = await createPostgresExecutor(undefined, {
    allowPglite: true,
    env: { NODE_ENV: 'test' }
  });
  const repo = new PostgresImmigrationRepository(executor, 'migration');

  try {
    const first = await repo.runTrackedMigrations();
    assert.equal(first.newlyApplied.length, POSTGRES_MIGRATIONS.length);
    assert.ok(first.newlyApplied.includes('005_phase938_autoupdate_foundation'));

    // Idempotent re-run applies zero new migrations and preserves seeded rows
    const second = await repo.runTrackedMigrations();
    assert.equal(second.newlyApplied.length, 0);
    assert.equal(second.alreadyApplied.length, POSTGRES_MIGRATIONS.length);

    const sources = await repo.getOfficialSources({ activeOnly: true });
    assert.equal(sources.length, 549, 'Expected exact 549 canonical verified official sources');
    assert.ok(sources.every((s) => s.portalUrl.startsWith('https://')));
    assert.ok(sources.every((s) => s.active === true));

    const uniqueIsos = new Set(sources.map((s) => s.iso2));
    assert.equal(uniqueIsos.size, 242, 'Expected 242 active sovereign hubs seeded');

    const integrity = await repo.auditIntegrity();
    assert.equal(integrity.ok, true);
    assert.equal(integrity.appliedMigrationsCount, POSTGRES_MIGRATIONS.length);
  } finally {
    await repo.close();
  }
});

test('Phase 9.38 — 2: PostgresJobLockStore and PostgresCheckpointStore persist locks, checkpoints, and sync_batch_cursors', async () => {
  const { repo } = await createMigratedPgliteRepo();

  try {
    const lockStore = new PostgresJobLockStore(repo);
    const checkpointStore = new PostgresCheckpointStore(repo);

    const firstLock = await lockStore.acquireLock('lock:immigration-sync', 'run-owner-1', 60_000, {
      jobName: 'immigration-sync'
    });
    assert.equal(firstLock.acquired, true);

    const contendedLock = await lockStore.acquireLock('lock:immigration-sync', 'run-owner-2', 60_000);
    assert.equal(contendedLock.acquired, false);
    assert.equal(contendedLock.existingOwner, 'run-owner-1');

    const wrongRelease = await lockStore.releaseLock('lock:immigration-sync', 'run-owner-2');
    assert.equal(wrongRelease, false);

    const released = await lockStore.releaseLock('lock:immigration-sync', 'run-owner-1');
    assert.equal(released, true);

    const reacquired = await lockStore.acquireLock('lock:immigration-sync', 'run-owner-2', 60_000);
    assert.equal(reacquired.acquired, true);
    await lockStore.releaseLock('lock:immigration-sync', 'run-owner-2');

    await checkpointStore.saveCheckpoint({
      checkpointId: 'cp-938-1',
      jobName: 'immigration-sync',
      runId: 'run-owner-1',
      status: 'IN_PROGRESS',
      cursorIndex: 6,
      totalItems: 125,
      completedKeys: ['SRC-AE-CONSULAR-PORTAL'],
      failedKeys: [],
      idempotencyKeys: ['SRC-AE-CONSULAR-PORTAL'],
      state: { batchSize: 6 }
    });

    const loadedCp = await checkpointStore.getCheckpoint('cp-938-1');
    assert.ok(loadedCp);
    assert.equal(loadedCp.cursorIndex, 6);
    assert.deepEqual(loadedCp.completedKeys, ['SRC-AE-CONSULAR-PORTAL']);

    const cursor = await repo.getSyncBatchCursor('immigration-sync');
    assert.ok(cursor);
    assert.equal(cursor.batchOffset, 6);
    assert.equal(cursor.lastProcessedSourceId, 'SRC-AE-CONSULAR-PORTAL');
  } finally {
    await repo.close();
  }
});

test('Phase 9.38 — 3: /api/cron/immigration-sync processes bounded batches, retries transient errors, stages diffs without auto-publishing, quarantines suspicious redirects, and stays fail-closed (501) without DB', async () => {
  const prevCronSecret = process.env.CRON_SECRET;
  const prevNeonUrl = process.env.NEON_APP_DATABASE_URL;
  process.env.CRON_SECRET = 'phase938_super_secret_cron_token';
  delete process.env.NEON_APP_DATABASE_URL;

  try {
    // A. Without DB configured -> honest HTTP 501 PERSISTENT_BACKEND_REQUIRED
    const statelessHandler = createCronHandler();
    const statelessMock = createMockRes();
    await statelessHandler(
      {
        method: 'GET',
        url: '/api/cron/immigration-sync',
        query: { job: 'immigration-sync' },
        headers: { authorization: 'Bearer phase938_super_secret_cron_token' }
      } as any,
      statelessMock.res
    );
    assert.equal(statelessMock.getStatus(), 501);
    assert.equal(statelessMock.getBody().status, 'PERSISTENT_BACKEND_REQUIRED');

    // B. With PostgreSQL repository configured -> live resumable batch execution
    const { repo } = await createMigratedPgliteRepo();
    try {
      const allSources = await repo.getOfficialSources({ activeOnly: true });
      const s0 = allSources[0];
      const s1 = allSources[1];
      const s2 = allSources[2];
      const s3 = allSources[3];

      // Align s0 baseline hash so unchanged check succeeds cleanly
      const unchangedBody = '<html><body><h1>Official Government Immigration Portal Stable Content</h1></body></html>';
      const unchangedHash = computeDeterministicContentHash(unchangedBody);
      await repo.updateOfficialSourceCheckState(s0.sourceId, {
        lastCheckedAt: '2026-11-10T00:00:00.000Z',
        lastStatus: 'VERIFIED_OFFICIAL',
        contentHash: unchangedHash
      });

      const originalS1Hash = s1.contentHash;
      let s0Attempts = 0;

      const cronHandler = createCronHandler({
        repository: repo,
        batchSize: 4,
        sourceBaseDelayMs: 5,
        sourceMaxAttempts: 3,
        sourceFetcher: async (url) => {
          if (url === s0.portalUrl) {
            s0Attempts += 1;
            if (s0Attempts === 1) {
              return {
                status: 503,
                ok: false,
                finalUrl: url,
                bodyText: 'Service temporarily unavailable',
                retrievedAt: new Date().toISOString(),
                errorMessage: 'Transient 503'
              };
            }
            return {
              status: 200,
              ok: true,
              finalUrl: url,
              bodyText: unchangedBody,
              retrievedAt: new Date().toISOString()
            };
          }
          if (url === s1.portalUrl) {
            return {
              status: 200,
              ok: true,
              finalUrl: url,
              bodyText: '<html><body><h1>Updated Visa Fee Schedule 2026 — Official Regulatory Notice</h1></body></html>',
              retrievedAt: new Date().toISOString()
            };
          }
          if (url === s2.portalUrl) {
            return {
              status: 200,
              ok: true,
              finalUrl: 'https://suspicious-non-gov-blog.example.com/fake-visa',
              bodyText: '<html><body>Third-party redirect body content that must be quarantined.</body></html>',
              retrievedAt: new Date().toISOString()
            };
          }
          return {
            status: 404,
            ok: false,
            finalUrl: url,
            bodyText: 'Not Found',
            retrievedAt: new Date().toISOString(),
            errorMessage: 'HTTP 404 Not Found'
          };
        }
      });

      const res1 = createMockRes();
      await cronHandler(
        {
          method: 'GET',
          url: '/api/cron/immigration-sync',
          query: { job: 'immigration-sync' },
          headers: { authorization: 'Bearer phase938_super_secret_cron_token' }
        } as any,
        res1.res
      );

      assert.equal(res1.getStatus(), 200);
      const body1 = res1.getBody();
      assert.equal(body1.success, true);
      assert.equal(body1.persistenceMode, 'NEON_POSTGRESQL');
      assert.equal(body1.autoPublished, false);
      assert.equal(body1.checkedInBatch, 4);
      assert.equal(body1.unchangedVerifiedInBatch, 1);
      assert.equal(body1.changedQueuedForHumanReview, 1);
      assert.equal(body1.quarantinedInBatch, 1);
      assert.equal(body1.failedInBatch, 1);
      assert.equal(body1.startOffset, 0);
      assert.equal(body1.nextBatchOffset, 4);
      assert.equal(s0Attempts, 2, 'Source 0 should have retried after transient HTTP 503');

      // Verify s1 change was staged into pending_verification_queue WITHOUT overwriting live content_hash
      const pendingQueue = await repo.getPendingVerificationQueue({ status: 'pending' });
      assert.equal(pendingQueue.length, 1);
      assert.equal(pendingQueue[0].sourceId, s1.sourceId);
      assert.equal(pendingQueue[0].status, 'pending');

      const s1After = await repo.getOfficialSourceById(s1.sourceId);
      assert.ok(s1After);
      assert.equal(s1After.lastStatus, 'CHANGED_AWAITING_HUMAN_REVIEW');
      assert.equal(
        s1After.contentHash,
        originalS1Hash,
        'Live content_hash must remain unchanged until human admin approval'
      );

      // Verify s2 suspicious redirect was quarantined in record_quarantines
      const quarantines = await repo.getRecordQuarantines({ activeOnly: true });
      assert.equal(quarantines.length, 1);
      assert.equal(quarantines[0].recordKey, s2.sourceId);

      // Verify all 4 retrievals logged in source_retrieval_history
      const history = await repo.getSourceRetrievalHistory({ limit: 20 });
      assert.equal(history.length, 4);

      // Verify cursor persisted and second run resumes at offset 4
      const cursor = await repo.getSyncBatchCursor('immigration-sync');
      assert.ok(cursor);
      assert.equal(cursor.batchOffset, 4);
      assert.equal(cursor.lastProcessedSourceId, s3.sourceId);

      // Verify distributed lock contention rejects overlapping run with HTTP 409
      await repo.acquireJobLock('lock:immigration-sync', 'active-external-runner', 60_000);
      const contendedRes = createMockRes();
      await cronHandler(
        {
          method: 'GET',
          url: '/api/cron/immigration-sync',
          query: { job: 'immigration-sync' },
          headers: { authorization: 'Bearer phase938_super_secret_cron_token' }
        } as any,
        contendedRes.res
      );
      assert.equal(contendedRes.getStatus(), 409);
      assert.equal(contendedRes.getBody().status, 'DUPLICATE_IN_PROGRESS');
      await repo.releaseJobLock('lock:immigration-sync', 'active-external-runner');
    } finally {
      await repo.close();
    }
  } finally {
    if (prevCronSecret === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = prevCronSecret;
    if (prevNeonUrl === undefined) delete process.env.NEON_APP_DATABASE_URL;
    else process.env.NEON_APP_DATABASE_URL = prevNeonUrl;
  }
});

test('Phase 9.38 — 4: /api/admin persists revoked JWT sessions in admin_revoked_sessions across stateless restarts', async () => {
  const prevAdminPass = process.env.ADMIN_PASSWORD;
  process.env.ADMIN_PASSWORD = 'Phase938StrongAdminPassword!@#';
  resetRevokedAdminSessions();

  const { repo } = await createMigratedPgliteRepo();

  try {
    const adminHandler = createAdminHandler({
      rateLimitStore: new InMemoryRateLimitStore(),
      repository: repo
    });

    // 1. Login via POST /api/admin
    const loginRes = createMockRes();
    await adminHandler(
      {
        method: 'POST',
        url: '/api/admin',
        headers: {
          host: 'www.visaapply.org',
          origin: 'https://www.visaapply.org',
          'x-forwarded-proto': 'https'
        },
        body: { password: 'Phase938StrongAdminPassword!@#' }
      } as any,
      loginRes.res
    );
    assert.equal(loginRes.getStatus(), 200);
    const { csrfToken } = loginRes.getBody();
    const cookieHeader = extractCookieHeader(loginRes.getHeaders()['set-cookie']);
    assert.ok(cookieHeader.includes('visaapply_admin_session='));

    // 2. Verify active session
    const checkBefore = createMockRes();
    await adminHandler(
      {
        method: 'GET',
        url: '/api/admin',
        headers: { host: 'www.visaapply.org', cookie: cookieHeader }
      } as any,
      checkBefore.res
    );
    assert.equal(checkBefore.getStatus(), 200);
    assert.equal(checkBefore.getBody().authenticated, true);
    assert.equal(checkBefore.getBody().persistenceMode, 'NEON_POSTGRESQL');

    // 3. Logout via DELETE /api/admin with CSRF token
    const logoutRes = createMockRes();
    await adminHandler(
      {
        method: 'DELETE',
        url: '/api/admin',
        headers: {
          host: 'www.visaapply.org',
          origin: 'https://www.visaapply.org',
          cookie: cookieHeader,
          'x-csrf-token': csrfToken
        }
      } as any,
      logoutRes.res
    );
    assert.equal(logoutRes.getStatus(), 200);

    // 4. Simulate serverless cold start by wiping in-memory revoked session set
    resetRevokedAdminSessions();

    // 5. Token must STILL be rejected via PostgreSQL admin_revoked_sessions
    const authParsed = extractAdminAuthFromRequest({
      headers: { cookie: cookieHeader }
    });
    assert.ok(authParsed.token);

    const checkAfterColdStart = createMockRes();
    await adminHandler(
      {
        method: 'GET',
        url: '/api/admin',
        headers: { host: 'www.visaapply.org', cookie: cookieHeader }
      } as any,
      checkAfterColdStart.res
    );
    assert.equal(checkAfterColdStart.getStatus(), 401);

    const monitoringAfterRevoke = createMockRes();
    await adminHandler(
      {
        method: 'GET',
        url: '/api/admin/source-monitoring',
        query: { route: 'source-monitoring' },
        headers: { host: 'www.visaapply.org', cookie: cookieHeader }
      } as any,
      monitoringAfterRevoke.res
    );
    assert.equal(monitoringAfterRevoke.getStatus(), 401);
  } finally {
    await repo.close();
    resetRevokedAdminSessions();
    if (prevAdminPass === undefined) delete process.env.ADMIN_PASSWORD;
    else process.env.ADMIN_PASSWORD = prevAdminPass;
  }
});

test('Phase 9.38 — 5: /api/admin/source-monitoring GET & POST actions (approve, reject, quarantine, resolve-quarantine) enforce CSRF and write audit trails', async () => {
  const prevAdminPass = process.env.ADMIN_PASSWORD;
  const prevNeonUrl = process.env.NEON_APP_DATABASE_URL;
  process.env.ADMIN_PASSWORD = 'Phase938StrongAdminPassword!@#';
  delete process.env.NEON_APP_DATABASE_URL;
  resetRevokedAdminSessions();

  const { repo } = await createMigratedPgliteRepo();

  try {
    const adminHandler = createAdminHandler({
      rateLimitStore: new InMemoryRateLimitStore(),
      repository: repo
    });

    // Login
    const loginRes = createMockRes();
    await adminHandler(
      {
        method: 'POST',
        url: '/api/admin',
        headers: {
          host: 'www.visaapply.org',
          origin: 'https://www.visaapply.org',
          'x-forwarded-proto': 'https'
        },
        body: { password: 'Phase938StrongAdminPassword!@#' }
      } as any,
      loginRes.res
    );
    const { csrfToken } = loginRes.getBody();
    const cookieHeader = extractCookieHeader(loginRes.getHeaders()['set-cookie']);

    // Stage 3 pending queue items (for approve, reject, quarantine)
    const sources = await repo.getOfficialSources({ activeOnly: true });
    const qApproveId = await repo.enqueuePendingVerification({
      iso2: sources[0].iso2,
      category: sources[0].category,
      sourceId: sources[0].sourceId,
      detectedChangeSummary: 'Fee update detected for approval test',
      proposedPayloadJson: {
        sourceId: sources[0].sourceId,
        contentHash: 'fnv64:approved0001:420',
        fee: 'USD 215'
      }
    });
    const qRejectId = await repo.enqueuePendingVerification({
      iso2: sources[1].iso2,
      category: sources[1].category,
      sourceId: sources[1].sourceId,
      detectedChangeSummary: 'Cosmetic banner change to reject'
    });
    const qQuarantineId = await repo.enqueuePendingVerification({
      iso2: sources[2].iso2,
      category: sources[2].category,
      sourceId: sources[2].sourceId,
      detectedChangeSummary: 'Conflicting fee figures to quarantine'
    });

    // 1. GET /api/admin/source-monitoring
    const getRes = createMockRes();
    await adminHandler(
      {
        method: 'GET',
        url: '/api/admin/source-monitoring',
        query: { route: 'source-monitoring' },
        headers: { host: 'www.visaapply.org', cookie: cookieHeader }
      } as any,
      getRes.res
    );
    assert.equal(getRes.getStatus(), 200);
    const snapshot = getRes.getBody();
    assert.equal(snapshot.persistenceMode, 'NEON_POSTGRESQL');
    assert.equal(snapshot.sources.length, 549);
    assert.equal(snapshot.pendingQueue.length, 3);

    // 2. Missing CSRF on POST must be rejected with 403
    const noCsrfRes = createMockRes();
    await adminHandler(
      {
        method: 'POST',
        url: '/api/admin/source-monitoring/approve',
        query: { route: 'source-monitoring', action: 'approve' },
        headers: {
          host: 'www.visaapply.org',
          origin: 'https://www.visaapply.org',
          cookie: cookieHeader
        },
        body: { queueId: qApproveId }
      } as any,
      noCsrfRes.res
    );
    assert.equal(noCsrfRes.getStatus(), 403);

    // 3. Approve queue item -> updates official_source_registry + writes published_visa_history + verification_decisions + admin_audit_logs
    const approveRes = createMockRes();
    await adminHandler(
      {
        method: 'POST',
        url: '/api/admin/source-monitoring/approve',
        query: { route: 'source-monitoring', action: 'approve' },
        headers: {
          host: 'www.visaapply.org',
          origin: 'https://www.visaapply.org',
          cookie: cookieHeader,
          'x-csrf-token': csrfToken
        },
        body: {
          queueId: qApproveId,
          adminUser: 'editor-qa',
          reviewerNotes: 'Verified against official government fee notice.',
          versionTag: 'v2026.12.08-1'
        }
      } as any,
      approveRes.res
    );
    assert.equal(approveRes.getStatus(), 200);
    assert.equal(approveRes.getBody().result.queueStatus, 'approved');
    assert.ok(approveRes.getBody().result.publishedHistoryId > 0);

    const updatedSource0 = await repo.getOfficialSourceById(sources[0].sourceId);
    assert.equal(updatedSource0?.contentHash, 'fnv64:approved0001:420');
    assert.equal(updatedSource0?.lastStatus, 'VERIFIED_OFFICIAL');

    const publishedHistory = await repo.getPublishedVisaHistory({ iso2: sources[0].iso2 });
    assert.equal(publishedHistory.length, 1);
    assert.equal(publishedHistory[0].versionTag, 'v2026.12.08-1');
    assert.equal(publishedHistory[0].approvedBy, 'editor-qa');

    // 4. Reject queue item
    const rejectRes = createMockRes();
    await adminHandler(
      {
        method: 'POST',
        url: '/api/admin/source-monitoring/reject',
        query: { route: 'source-monitoring', action: 'reject' },
        headers: {
          host: 'www.visaapply.org',
          origin: 'https://www.visaapply.org',
          cookie: cookieHeader,
          'x-csrf-token': csrfToken
        },
        body: {
          queueId: qRejectId,
          adminUser: 'editor-qa',
          reviewerNotes: 'Footer layout update only; no policy change.'
        }
      } as any,
      rejectRes.res
    );
    assert.equal(rejectRes.getStatus(), 200);
    assert.equal(rejectRes.getBody().result.queueStatus, 'rejected');

    // 5. Quarantine queue item -> creates record_quarantines entry, then resolve-quarantine
    const quarantineRes = createMockRes();
    await adminHandler(
      {
        method: 'POST',
        url: '/api/admin/source-monitoring/quarantine',
        query: { route: 'source-monitoring', action: 'quarantine' },
        headers: {
          host: 'www.visaapply.org',
          origin: 'https://www.visaapply.org',
          cookie: cookieHeader,
          'x-csrf-token': csrfToken
        },
        body: {
          queueId: qQuarantineId,
          adminUser: 'editor-qa',
          reason: 'Conflicting consulate and ministry fee tables.'
        }
      } as any,
      quarantineRes.res
    );
    assert.equal(quarantineRes.getStatus(), 200);
    const quarantineId = quarantineRes.getBody().result.quarantineId;
    assert.ok(quarantineId > 0);

    const resolveRes = createMockRes();
    await adminHandler(
      {
        method: 'POST',
        url: '/api/admin/source-monitoring/resolve-quarantine',
        query: { route: 'source-monitoring', action: 'resolve-quarantine' },
        headers: {
          host: 'www.visaapply.org',
          origin: 'https://www.visaapply.org',
          cookie: cookieHeader,
          'x-csrf-token': csrfToken
        },
        body: {
          quarantineId,
          adminUser: 'editor-qa'
        }
      } as any,
      resolveRes.res
    );
    assert.equal(resolveRes.getStatus(), 200);
    assert.equal(resolveRes.getBody().resolved, true);

    const decisions = await repo.getVerificationDecisions({ limit: 10 });
    assert.equal(decisions.length, 3);

    const auditLogs = await repo.getAdminAuditLogs(20);
    assert.ok(auditLogs.some((l) => l.action === 'VERIFICATION_APPROVE'));
    assert.ok(auditLogs.some((l) => l.action === 'VERIFICATION_REJECT'));
    assert.ok(auditLogs.some((l) => l.action === 'VERIFICATION_QUARANTINE'));
    assert.ok(auditLogs.some((l) => l.action === 'RESOLVE_RECORD_QUARANTINE'));

    // 6. Client helper falls back cleanly to local preview when API returns 501
    const fallbackPayload = await fetchLiveSourceMonitoringState({
      fetchImpl: (async () =>
        ({
          ok: false,
          status: 501,
          json: async () => ({ success: false, status: 'PERSISTENT_BACKEND_REQUIRED' })
        }) as any)
    });
    assert.equal(fallbackPayload.connected, false);
    assert.equal(fallbackPayload.persistenceMode, 'BROWSER_SESSION_PREVIEW_ONLY');
    assert.equal(fallbackPayload.sources.length, 549);

    // 7. Client helper connects cleanly when API returns 200 NEON_POSTGRESQL
    const livePayload = await fetchLiveSourceMonitoringState({
      fetchImpl: (async () =>
        ({
          ok: true,
          status: 200,
          json: async () => snapshot
        }) as any)
    });
    assert.equal(livePayload.connected, true);
    assert.equal(livePayload.persistenceMode, 'NEON_POSTGRESQL');
    assert.equal(livePayload.sources.length, 549);
  } finally {
    await repo.close();
    resetRevokedAdminSessions();
    if (prevAdminPass === undefined) delete process.env.ADMIN_PASSWORD;
    else process.env.ADMIN_PASSWORD = prevAdminPass;
    if (prevNeonUrl === undefined) delete process.env.NEON_APP_DATABASE_URL;
    else process.env.NEON_APP_DATABASE_URL = prevNeonUrl;
  }
});

test('Phase 9.38 — 6: vercel.json enables daily cron (0 3 * * *) and places /api/admin/source-monitoring rewrites before /api/:path*', () => {
  const vercelConfig = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));

  assert.ok(Array.isArray(vercelConfig.crons) && vercelConfig.crons.length === 1);
  assert.deepEqual(vercelConfig.crons[0], {
    path: '/api/cron/immigration-sync',
    schedule: '0 3 * * *'
  });

  const rewrites: Array<{ source: string; destination: string }> = vercelConfig.rewrites;
  const monitoringIdx = rewrites.findIndex(
    (r) =>
      r.source === '/api/admin/source-monitoring' &&
      r.destination === '/api/admin?route=source-monitoring'
  );
  const monitoringActionIdx = rewrites.findIndex(
    (r) =>
      r.source === '/api/admin/source-monitoring/:action' &&
      r.destination === '/api/admin?route=source-monitoring&action=:action'
  );
  const apiWildcardIdx = rewrites.findIndex((r) => r.source === '/api/:path*');
  const spaCatchAllIdx = rewrites.findIndex((r) => r.destination === '/api/render?path=/$1');

  assert.ok(monitoringIdx >= 0, 'Base /api/admin/source-monitoring rewrite missing');
  assert.ok(monitoringActionIdx >= 0, 'Action /api/admin/source-monitoring/:action rewrite missing');
  assert.ok(monitoringIdx < apiWildcardIdx, 'Source monitoring rewrite must precede /api/:path*');
  assert.ok(monitoringActionIdx < apiWildcardIdx, 'Source monitoring action rewrite must precede /api/:path*');
  assert.ok(apiWildcardIdx < spaCatchAllIdx, '/api/:path* must precede SPA catch-all');
});
