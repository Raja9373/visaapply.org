import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { getReadWriteRepository, hasConfiguredAppPostgresUrl } from '../src/db/databaseProvider.js';
import type { ReadWriteImmigrationRepository } from '../src/db/repository.js';
import {
  classifySourceAuthority,
  computeDeterministicContentHash,
  type SourceContentFetcher,
  type SourceFetchResponse
} from '../src/services/immigrationAutoSync.js';
import { applyRestrictedCorsHeaders, verifyCronAuth } from '../src/utils/authSecurity.js';
import {
  CheckpointStore,
  FileCheckpointStore,
  FileJobLockStore,
  JobLockStore,
  PostgresCheckpointStore,
  PostgresJobLockStore,
  classifyAutomationError,
  executeWithBoundedRetry,
  runCheckpointedAutomationJob
} from '../src/utils/automationPipeline.js';
import { recordOperationalEvent, redactSensitiveData } from '../src/utils/operationalObservability.js';
import { applySecurityHeaders } from '../src/utils/securityHardening.js';

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';
const MAX_FETCH_BODY_CHARS = 250_000;

export interface CronTopic {
  from: string;
  to: string;
  type: string;
}

const DEFAULT_TRENDING_TOPICS: CronTopic[] = [
  { from: 'India', to: 'UAE', type: 'Dubai Tourist Visa' },
  { from: 'India', to: 'Canada', type: 'Work Visa' },
  { from: 'India', to: 'USA', type: 'Student Visa' },
  { from: 'India', to: 'UK', type: 'Visitor Visa' },
  { from: 'USA', to: 'Schengen', type: 'Tourist Visa' }
];

export interface CronHandlerDependencies {
  repository?: ReadWriteImmigrationRepository;
  lockStore?: JobLockStore;
  checkpointStore?: CheckpointStore;
  checkpointId?: string;
  topics?: CronTopic[];
  generateTopicContent?: (topic: CronTopic, signal: AbortSignal) => Promise<string>;
  sourceFetcher?: SourceContentFetcher;
  batchSize?: number;
  maxExecutionTimeMs?: number;
  sourceTimeoutMs?: number;
  sourceMaxAttempts?: number;
  sourceBaseDelayMs?: number;
  maxAttempts?: number;
  timeoutMs?: number;
  baseDelayMs?: number;
}

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!host) return true;
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }
  if (/^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) || /^169\.254\./.test(host)) {
    return true;
  }
  const match172 = host.match(/^172\.(\d+)\./);
  if (match172) {
    const secondOctet = Number(match172[1]);
    if (secondOctet >= 16 && secondOctet <= 31) return true;
  }
  if (/^(fc|fd|fe80)/i.test(host)) {
    return true;
  }
  return false;
}

export function validateOfficialOutboundUrl(urlStr: string): { safe: boolean; reason?: string } {
  let parsed: URL;
  try {
    parsed = new URL(urlStr.trim());
  } catch {
    return { safe: false, reason: 'Malformed URL syntax.' };
  }
  if (parsed.protocol !== 'https:') {
    return { safe: false, reason: 'Only HTTPS official portals are permitted.' };
  }
  if (parsed.username || parsed.password) {
    return { safe: false, reason: 'Credentials embedded in URL are not allowed.' };
  }
  if (isPrivateOrLoopbackHost(parsed.hostname)) {
    return { safe: false, reason: 'Private, loopback, or link-local hosts are blocked.' };
  }
  const authority = classifySourceAuthority(parsed.toString());
  if (authority.classification !== 'OFFICIAL_GOVERNMENT') {
    return { safe: false, reason: authority.reason };
  }
  return { safe: true };
}

async function defaultOfficialSourceFetcher(
  url: string,
  timeoutMs: number
): Promise<SourceFetchResponse> {
  const urlCheck = validateOfficialOutboundUrl(url);
  if (!urlCheck.safe) {
    throw new Error(`VALIDATION_ERROR: Blocked outbound URL (${urlCheck.reason})`);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(500, timeoutMs));
  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'VisaApplyOfficialSourceMonitor/1.0 (+https://www.visaapply.org)',
        Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8'
      }
    });
    const rawText = await response.text();
    const bodyText =
      rawText.length > MAX_FETCH_BODY_CHARS ? rawText.slice(0, MAX_FETCH_BODY_CHARS) : rawText;

    return {
      status: response.status,
      ok: response.ok,
      finalUrl: response.url || url,
      bodyText,
      retrievedAt: new Date().toISOString()
    };
  } finally {
    clearTimeout(timer);
  }
}

export function createCronHandler(deps: CronHandlerDependencies = {}) {
  const fallbackFileLockStore = deps.lockStore || new FileJobLockStore();
  const fallbackFileCheckpointStore = deps.checkpointStore || new FileCheckpointStore();
  const topics = deps.topics || DEFAULT_TRENDING_TOPICS;

  return async function cronHandler(req: VercelRequest, res: VercelResponse) {
    applySecurityHeaders(res, { isApi: true });
    applyRestrictedCorsHeaders(
      req,
      res,
      'GET, POST, OPTIONS',
      'Content-Type, Authorization, X-Cron-Secret'
    );

    if (req.method === 'OPTIONS') return res.status(200).end();

    const auth = verifyCronAuth(req, { allowedMethods: ['GET', 'POST'] });
    if (!auth.authorized) {
      return res.status(auth.statusCode).json({
        success: false,
        status: auth.status,
        error: redactSensitiveData(auth.message)
      });
    }

    const reqUrl = String(req.url || '');
    const jobParam =
      typeof req.query?.job === 'string'
        ? req.query.job
        : Array.isArray(req.query?.job)
          ? req.query.job[0]
          : '';
    const isImmigrationSyncJob =
      jobParam === 'immigration-sync' ||
      reqUrl.startsWith('/api/cron/immigration-sync') ||
      reqUrl.includes('job=immigration-sync');

    let repo: ReadWriteImmigrationRepository | null = deps.repository || null;
    if (!repo && hasConfiguredAppPostgresUrl()) {
      try {
        repo = await getReadWriteRepository();
      } catch (err) {
        const classified = classifyAutomationError(err);
        recordOperationalEvent({
          category: 'CRON_EXECUTION',
          severity: 'ERROR',
          component: 'api/cron',
          message: `Failed to initialize PostgreSQL repository for cron: ${classified.message}`
        });
        return res.status(503).json({
          success: false,
          status: 'DATABASE_UNAVAILABLE',
          error: 'Persistent PostgreSQL repository is configured but currently unavailable.'
        });
      }
    }

    const activeLockStore: JobLockStore =
      deps.lockStore || (repo ? new PostgresJobLockStore(repo) : fallbackFileLockStore);
    const activeCheckpointStore: CheckpointStore =
      deps.checkpointStore || (repo ? new PostgresCheckpointStore(repo) : fallbackFileCheckpointStore);

    // ========================================================================
    // JOB 1: /api/cron/immigration-sync — Official Source Monitoring Batch Sync
    // ========================================================================
    if (isImmigrationSyncJob) {
      if (!repo) {
        return res.status(501).json({
          success: false,
          status: 'PERSISTENT_BACKEND_REQUIRED',
          error:
            'The /api/cron/immigration-sync job requires NEON_APP_DATABASE_URL (PostgreSQL Migration 005) and is not active in stateless serverless deployment.'
        });
      }

      const startMs = Date.now();
      const startedAt = new Date(startMs).toISOString();
      const runId = `immigration-sync-${crypto.randomUUID()}`;
      const lockKey = 'lock:immigration-sync';
      const lockRes = await activeLockStore.acquireLock(lockKey, runId, 4 * 60 * 1000, {
        jobName: 'immigration-sync'
      });

      if (!lockRes.acquired) {
        return res.status(409).json({
          success: false,
          runId,
          status: 'DUPLICATE_IN_PROGRESS',
          error: 'Immigration sync job already executing; overlapping run rejected.'
        });
      }

      try {
        const activeSources = await repo.getOfficialSources({ activeOnly: true });
        const totalSources = activeSources.length;

        const queryBatchRaw =
          typeof req.query?.batchSize === 'string' ? Number(req.query.batchSize) : undefined;
        const requestedBatchSize =
          queryBatchRaw && Number.isFinite(queryBatchRaw)
            ? queryBatchRaw
            : (deps.batchSize ?? 6);
        const batchSize = Math.max(1, Math.min(Math.floor(requestedBatchSize), 20));
        const maxExecutionTimeMs = Math.max(500, deps.maxExecutionTimeMs ?? 25_000);
        const sourceTimeoutMs = Math.max(200, deps.sourceTimeoutMs ?? 8_000);
        const sourceMaxAttempts = Math.max(1, Math.min(deps.sourceMaxAttempts ?? 3, 4));
        const sourceBaseDelayMs = Math.max(0, deps.sourceBaseDelayMs ?? 300);
        const fetcher = deps.sourceFetcher || defaultOfficialSourceFetcher;

        const existingCursor = await repo.getSyncBatchCursor('immigration-sync');
        const startOffset =
          totalSources > 0 ? Math.max(0, Number(existingCursor?.batchOffset ?? 0)) % totalSources : 0;

        const batchSources = [];
        for (let i = 0; i < batchSize && i < totalSources; i++) {
          batchSources.push(activeSources[(startOffset + i) % totalSources]);
        }

        let checkedInBatch = 0;
        let unchangedVerifiedInBatch = 0;
        let changedQueuedForHumanReview = 0;
        let failedInBatch = 0;
        let quarantinedInBatch = 0;
        let stoppedDueToTimeBudget = false;
        let lastProcessedSourceId: string | null = existingCursor?.lastProcessedSourceId ?? null;
        const queuedIds: number[] = [];
        const completedKeys: string[] = [];
        const failedKeys: string[] = [];

        for (const source of batchSources) {
          if (Date.now() - startMs >= maxExecutionTimeMs && checkedInBatch > 0) {
            stoppedDueToTimeBudget = true;
            break;
          }

          checkedInBatch += 1;
          lastProcessedSourceId = source.sourceId;
          const fetchStart = Date.now();
          const nowIso = new Date().toISOString();

          const urlSafety = validateOfficialOutboundUrl(source.portalUrl);
          if (!urlSafety.safe) {
            quarantinedInBatch += 1;
            failedKeys.push(source.sourceId);
            const reason = `Blocked unsafe source URL: ${urlSafety.reason || 'non-official domain'}`;
            await repo.insertSourceRetrievalHistory({
              sourceId: source.sourceId,
              fetchedAt: nowIso,
              httpStatus: null,
              contentHash: null,
              diffDetected: false,
              errorMessage: reason,
              responseTimeMs: Math.max(1, Date.now() - fetchStart)
            });
            await repo.createRecordQuarantine({
              iso2: source.iso2,
              recordKey: source.sourceId,
              reason,
              quarantinedBy: 'cron:immigration-sync'
            });
            await repo.updateOfficialSourceCheckState(source.sourceId, {
              lastCheckedAt: nowIso,
              lastStatus: 'QUARANTINED'
            });
            continue;
          }

          try {
            const { result: response } = await executeWithBoundedRetry(
              async (_signal) => {
                const resFetch = await fetcher(source.portalUrl, sourceTimeoutMs);
                if (resFetch.status === 429 || resFetch.status >= 500) {
                  const retryErr = new Error(
                    resFetch.errorMessage || `Official portal returned HTTP ${resFetch.status}`
                  ) as Error & { status?: number };
                  retryErr.status = resFetch.status;
                  throw retryErr;
                }
                return resFetch;
              },
              {
                maxAttempts: sourceMaxAttempts,
                timeoutMs: sourceTimeoutMs + 500,
                baseDelayMs: sourceBaseDelayMs,
                maxDelayMs: 3000,
                jitterMs: 50,
                component: 'cron:immigration-sync'
              }
            );

            const responseTimeMs = Math.max(1, Date.now() - fetchStart);
            const fetchedAt = response.retrievedAt || new Date().toISOString();

            if (!response.ok || response.status < 200 || response.status >= 400) {
              failedInBatch += 1;
              failedKeys.push(source.sourceId);
              const errMsg = redactSensitiveData(
                response.errorMessage || `HTTP ${response.status} returned by official portal`
              );
              await repo.insertSourceRetrievalHistory({
                sourceId: source.sourceId,
                fetchedAt,
                httpStatus: response.status,
                contentHash: null,
                diffDetected: false,
                errorMessage: errMsg,
                responseTimeMs
              });
              await repo.updateOfficialSourceCheckState(source.sourceId, {
                lastCheckedAt: fetchedAt,
                lastStatus: 'UNAVAILABLE_OR_FAILED'
              });
              await repo.recordDeadLetterItem({
                jobName: 'immigration-sync',
                runId,
                targetKey: source.sourceId,
                failureClass: 'SOURCE_UNAVAILABLE',
                errorMessage: errMsg,
                payload: { iso2: source.iso2, httpStatus: response.status }
              });
              continue;
            }

            const finalUrl = response.finalUrl || source.portalUrl;
            const redirectSafety = validateOfficialOutboundUrl(finalUrl);
            if (!redirectSafety.safe) {
              quarantinedInBatch += 1;
              failedKeys.push(source.sourceId);
              const reason = `SUSPICIOUS_REDIRECT: Official URL redirected to unverified destination (${redactSensitiveData(finalUrl)}). Previous verified record preserved.`;
              await repo.insertSourceRetrievalHistory({
                sourceId: source.sourceId,
                fetchedAt,
                httpStatus: response.status,
                contentHash: null,
                diffDetected: false,
                errorMessage: reason,
                responseTimeMs
              });
              await repo.createRecordQuarantine({
                iso2: source.iso2,
                recordKey: source.sourceId,
                reason,
                quarantinedBy: 'cron:immigration-sync'
              });
              await repo.updateOfficialSourceCheckState(source.sourceId, {
                lastCheckedAt: fetchedAt,
                lastStatus: 'QUARANTINED'
              });
              continue;
            }

            if (!response.bodyText || response.bodyText.trim().length < 20) {
              quarantinedInBatch += 1;
              failedKeys.push(source.sourceId);
              const reason =
                'MALFORMED_OR_UNPARSEABLE_RESPONSE: Official portal returned empty or unreadable content. Previous verified record preserved.';
              await repo.insertSourceRetrievalHistory({
                sourceId: source.sourceId,
                fetchedAt,
                httpStatus: response.status,
                contentHash: null,
                diffDetected: false,
                errorMessage: reason,
                responseTimeMs
              });
              await repo.createRecordQuarantine({
                iso2: source.iso2,
                recordKey: source.sourceId,
                reason,
                quarantinedBy: 'cron:immigration-sync'
              });
              await repo.updateOfficialSourceCheckState(source.sourceId, {
                lastCheckedAt: fetchedAt,
                lastStatus: 'QUARANTINED'
              });
              continue;
            }

            const newHash = computeDeterministicContentHash(response.bodyText);
            const previousHash = source.contentHash;
            const diffDetected = Boolean(previousHash && previousHash !== newHash);

            await repo.insertSourceRetrievalHistory({
              sourceId: source.sourceId,
              fetchedAt,
              httpStatus: response.status,
              contentHash: newHash,
              diffDetected,
              errorMessage: null,
              responseTimeMs
            });

            if (diffDetected) {
              changedQueuedForHumanReview += 1;
              const queueId = await repo.enqueuePendingVerification({
                iso2: source.iso2,
                category: source.category,
                sourceId: source.sourceId,
                detectedChangeSummary: `Content fingerprint changed on ${source.authorityName} (${source.iso2}). Staged for mandatory human verification; live visa data remains unchanged.`,
                rawDiffJson: {
                  previousContentHash: previousHash,
                  newContentHash: newHash,
                  finalUrl,
                  httpStatus: response.status,
                  fetchedAt
                },
                proposedPayloadJson: {
                  sourceId: source.sourceId,
                  iso2: source.iso2,
                  category: source.category,
                  authorityName: source.authorityName,
                  portalUrl: source.portalUrl,
                  contentHash: newHash,
                  autoPublished: false
                },
                status: 'pending'
              });
              queuedIds.push(queueId);

              // Do NOT overwrite official_source_registry.content_hash until a human admin approves!
              await repo.updateOfficialSourceCheckState(source.sourceId, {
                lastCheckedAt: fetchedAt,
                lastStatus: 'CHANGED_AWAITING_HUMAN_REVIEW'
              });
            } else {
              unchangedVerifiedInBatch += 1;
              await repo.updateOfficialSourceCheckState(source.sourceId, {
                lastCheckedAt: fetchedAt,
                lastStatus: 'VERIFIED_OFFICIAL',
                contentHash: previousHash || newHash
              });
            }

            completedKeys.push(source.sourceId);
          } catch (err: any) {
            failedInBatch += 1;
            failedKeys.push(source.sourceId);
            const classified = classifyAutomationError(err, err?.httpStatus ?? err?.status);
            const responseTimeMs = Math.max(1, Date.now() - fetchStart);
            await repo.insertSourceRetrievalHistory({
              sourceId: source.sourceId,
              fetchedAt: new Date().toISOString(),
              httpStatus: classified.httpStatus ?? null,
              contentHash: null,
              diffDetected: false,
              errorMessage: classified.message,
              responseTimeMs
            });
            await repo.updateOfficialSourceCheckState(source.sourceId, {
              lastCheckedAt: new Date().toISOString(),
              lastStatus: 'UNAVAILABLE_OR_FAILED'
            });
            await repo.recordDeadLetterItem({
              jobName: 'immigration-sync',
              runId,
              targetKey: source.sourceId,
              failureClass: classified.failureClass,
              errorMessage: classified.message,
              retryCount: Number(err?.attempts || 1),
              payload: { iso2: source.iso2, portalUrl: source.portalUrl }
            });
          }
        }

        const nextBatchOffset =
          totalSources > 0 ? (startOffset + checkedInBatch) % totalSources : 0;
        const completedAt = new Date().toISOString();
        const batchStatus =
          failedInBatch === 0 && quarantinedInBatch === 0
            ? 'COMPLETED'
            : completedKeys.length > 0
              ? 'PARTIAL_FAILED'
              : 'FAILED';

        await activeCheckpointStore.saveCheckpoint({
          checkpointId: `immigration-sync-${completedAt.split('T')[0]}`,
          jobName: 'immigration-sync',
          runId,
          status: batchStatus,
          cursorIndex: nextBatchOffset,
          totalItems: totalSources,
          completedKeys,
          failedKeys,
          idempotencyKeys: completedKeys,
          state: {
            startOffset,
            nextBatchOffset,
            checkedInBatch,
            changedQueuedForHumanReview,
            failedInBatch,
            quarantinedInBatch
          }
        });

        await repo.upsertSyncBatchCursor({
          jobName: 'immigration-sync',
          lastProcessedSourceId,
          batchOffset: nextBatchOffset,
          updatedAt: completedAt
        });

        await repo.logCronExecutionToDb({
          id: runId,
          cronName: 'immigration-sync',
          httpMethod: String(req.method || 'GET'),
          targetCountries: Array.from(new Set(batchSources.map((s) => s.iso2))),
          status: batchStatus,
          checkedCount: checkedInBatch,
          updatesFound: changedQueuedForHumanReview,
          logMessage:
            failedInBatch > 0 || quarantinedInBatch > 0
              ? `Checked ${checkedInBatch} sources (${changedQueuedForHumanReview} staged, ${failedInBatch} failed, ${quarantinedInBatch} quarantined)`
              : `Checked ${checkedInBatch} official sources (${changedQueuedForHumanReview} staged for human review)`,
          executionDurationMs: Date.now() - startMs,
          missedRunResumed: startOffset > 0
        });

        recordOperationalEvent({
          category: 'CRON_EXECUTION',
          severity: failedInBatch > 0 || quarantinedInBatch > 0 ? 'WARN' : 'INFO',
          component: 'api/cron:immigration-sync',
          message: `Run ${runId} checked ${checkedInBatch}/${totalSources} official sources (queued=${changedQueuedForHumanReview}, failed=${failedInBatch}, quarantined=${quarantinedInBatch}, nextOffset=${nextBatchOffset}).`
        });

        return res.status(200).json({
          success: true,
          runId,
          job: 'immigration-sync',
          persistenceMode: 'NEON_POSTGRESQL',
          status: batchStatus,
          autoPublished: false,
          totalOfficialSources: totalSources,
          startOffset,
          nextBatchOffset,
          lastProcessedSourceId,
          checkedInBatch,
          unchangedVerifiedInBatch,
          changedQueuedForHumanReview,
          failedInBatch,
          quarantinedInBatch,
          stoppedDueToTimeBudget,
          queuedIds,
          executionDurationMs: Date.now() - startMs
        });
      } catch (error: any) {
        const classified = classifyAutomationError(error);
        recordOperationalEvent({
          category: 'CRON_EXECUTION',
          severity: 'ERROR',
          component: 'api/cron:immigration-sync',
          message: `Unhandled immigration-sync error (${classified.failureClass}): ${classified.message}`
        });
        return res.status(classified.httpStatus || 500).json({
          success: false,
          runId,
          job: 'immigration-sync',
          failureClass: classified.failureClass,
          error: classified.message || 'Immigration sync failed'
        });
      } finally {
        await activeLockStore.releaseLock(lockKey, runId);
      }
    }

    // ========================================================================
    // JOB 2: Default /api/cron — Editorial Draft Generation (Gemini)
    // ========================================================================
    const startMs = Date.now();
    const runId = `vercel-cron-${crypto.randomUUID()}`;

    try {
      const GEMINI_KEY = (process.env.GEMINI_API_KEY || '').trim();
      if (!GEMINI_KEY || GEMINI_KEY === 'dummy_key') {
        recordOperationalEvent({
          category: 'CRON_EXECUTION',
          severity: 'ERROR',
          component: 'api/cron',
          message: 'Aborted cron draft generation: GEMINI_API_KEY missing (fail-closed).'
        });
        return res.status(503).json({
          success: false,
          runId,
          failureClass: 'MISSING_CREDENTIALS',
          error: 'GEMINI_API_KEY is not configured in environment.'
        });
      }

      const todayDate = new Date().toISOString().split('T')[0];
      const checkpointId = deps.checkpointId || `api-cron-${todayDate}`;

      const defaultGenerator = async (topic: CronTopic, signal: AbortSignal): Promise<string> => {
        if (signal.aborted) {
          throw new Error('Request aborted before Gemini call');
        }
        const ai = new GoogleGenAI({
          apiKey: GEMINI_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build'
            }
          }
        });

        const prompt = `Write a detailed 800-word SEO visa guide for ${topic.from} to ${topic.to} ${topic.type} 2026. Include: fees, documents, processing time, eligibility, application steps, tips. Use markdown. Make it helpful, accurate, human-like. Only cite verifiable consular facts. Title: ${topic.from} to ${topic.to} ${topic.type} Guide 2026`;
        const response: any = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: {
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW
            }
          }
        });
        const text = String(response?.text || '').trim();
        if (text.length <= 100) {
          throw new Error('VALIDATION_ERROR: Gemini returned insufficient draft content');
        }
        return text;
      };

      const generateFn = deps.generateTopicContent || defaultGenerator;
      const drafts: any[] = [];
      const failedTopics: Array<{ topic: string; failureClass?: string; error?: string }> = [];

      const jobResult = await runCheckpointedAutomationJob<CronTopic, any>({
        jobName: 'vercel-cron-drafts',
        checkpointId,
        lockKey: 'lock:vercel-cron-drafts',
        lockTtlMs: 4 * 60 * 1000,
        runId,
        items: topics,
        lockStore: activeLockStore,
        checkpointStore: activeCheckpointStore,
        getItemKey: (t) =>
          `${t.from.toLowerCase()}-to-${t.to.toLowerCase()}-${t.type.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        getIdempotencyKey: (t) =>
          `${todayDate}:${t.from.toLowerCase()}:${t.to.toLowerCase()}:${t.type.toLowerCase()}`,
        retryOptions: {
          maxAttempts: deps.maxAttempts ?? 3,
          timeoutMs: deps.timeoutMs ?? 25000,
          baseDelayMs: deps.baseDelayMs ?? 500,
          maxDelayMs: 6000
        },
        processItem: async (topic, signal) => {
          const content = await generateFn(topic, signal);
          const routeSlug = `${topic.from.toLowerCase()}-to-${topic.to.toLowerCase()}-${topic.type
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')}-${todayDate}`;
          const draft = {
            id: `draft-${routeSlug}`,
            title: `${topic.from} to ${topic.to} ${topic.type} 2026 - Complete Guide`,
            route: routeSlug,
            visaType: topic.type,
            content,
            date: new Date().toISOString(),
            status: 'PENDING_HUMAN_REVIEW',
            reviewRequired: true,
            autoPublished: false,
            fees: 'Verify on official embassy portal before publication',
            docs: 'Passport, Financial Proofs, Application Form'
          };
          drafts.push(draft);
          return draft;
        }
      });

      if (jobResult.status === 'DUPLICATE_IN_PROGRESS') {
        return res.status(409).json({
          success: false,
          runId,
          status: 'DUPLICATE_IN_PROGRESS',
          error: 'Cron job already executing; overlapping run rejected.'
        });
      }

      for (const outcome of jobResult.outcomes) {
        if (outcome.status === 'FAILED_QUARANTINED') {
          failedTopics.push({
            topic: outcome.key,
            failureClass: outcome.failureClass,
            error: redactSensitiveData(outcome.errorMessage || 'Failed')
          });
        }
      }

      recordOperationalEvent({
        category: 'CRON_EXECUTION',
        severity: jobResult.failedCount > 0 ? 'WARN' : 'INFO',
        component: 'api/cron',
        message: `Run ${runId} finished: status=${jobResult.status}, created=${drafts.length}, skipped=${jobResult.skippedCount}, failed=${jobResult.failedCount}`,
        details: {
          runId,
          durationMs: Date.now() - startMs,
          status: jobResult.status
        }
      });

      if (drafts.length === 0 && jobResult.skippedCount === 0) {
        const firstFailure = failedTopics[0]?.failureClass;
        const statusCode = firstFailure === 'QUOTA_EXHAUSTED' ? 429 : 502;
        return res.status(statusCode).json({
          success: false,
          runId,
          status: jobResult.status,
          failureClass: firstFailure || 'UNKNOWN_ERROR',
          error: 'Gemini generation failed for all topics; zero drafts created.',
          failedTopics
        });
      }

      return res.status(200).json({
        success: true,
        runId,
        status: jobResult.status,
        resumedFromCheckpoint: jobResult.resumedFromCheckpoint,
        persistenceMode: repo ? 'NEON_POSTGRESQL' : 'LOCAL_FILE_FALLBACK',
        message: `Processed ${jobResult.totalItems} topics (created=${drafts.length}, skippedIdempotent=${jobResult.skippedCount}, failed=${jobResult.failedCount}) pending human review`,
        drafts,
        count: drafts.length,
        skippedCount: jobResult.skippedCount,
        failedTopics,
        executionDurationMs: Date.now() - startMs
      });
    } catch (error: any) {
      const classified = classifyAutomationError(error);
      recordOperationalEvent({
        category: 'CRON_EXECUTION',
        severity: 'ERROR',
        component: 'api/cron',
        message: `Unhandled cron error (${classified.failureClass}): ${classified.message}`
      });
      return res.status(classified.httpStatus || 500).json({
        success: false,
        runId,
        failureClass: classified.failureClass,
        error: classified.message || 'Cron execution failed'
      });
    }
  };
}

export default createCronHandler();
