import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getReadWriteRepository, hasConfiguredAppPostgresUrl } from '../src/db/databaseProvider.js';
import type {
  ReadWriteImmigrationRepository,
  VerificationDecisionAction,
  VerificationQueueStatus
} from '../src/db/repository.js';
import {
  applyRestrictedCorsHeaders,
  buildAdminSessionCookies,
  buildClearAdminSessionCookies,
  createAdminSession,
  extractAdminAuthFromRequest,
  isSecureRequest,
  revokeAdminSession,
  verifyAdminCsrfRequest,
  verifyAdminPassword,
  verifyAdminSession
} from '../src/utils/authSecurity.js';
import { redactSensitiveData } from '../src/utils/operationalObservability.js';
import {
  RATE_LIMIT_POLICIES,
  type RateLimitStore,
  applySecurityHeaders,
  defaultRateLimitStore,
  enforceRateLimit
} from '../src/utils/securityHardening.js';

const ALLOWED_QUEUE_STATUSES = new Set<VerificationQueueStatus>([
  'pending',
  'approved',
  'rejected',
  'quarantined'
]);

const ALLOWED_MONITORING_ACTIONS = new Set([
  'approve',
  'reject',
  'quarantine',
  'resolve-quarantine'
]);

function getSingleQueryParam(req: VercelRequest, key: string): string {
  const val = req.query?.[key];
  if (typeof val === 'string') return val.trim();
  if (Array.isArray(val) && typeof val[0] === 'string') return val[0].trim();
  return '';
}

function isSourceMonitoringRoute(req: VercelRequest): boolean {
  const routeParam = getSingleQueryParam(req, 'route').toLowerCase();
  if (routeParam === 'source-monitoring') return true;
  const pathname = String(req.url || '').split('?')[0];
  return (
    pathname === '/api/admin/source-monitoring' ||
    pathname.startsWith('/api/admin/source-monitoring/')
  );
}

function extractMonitoringActionFromRequest(req: VercelRequest, body: any): string {
  const fromQuery = getSingleQueryParam(req, 'action').toLowerCase();
  if (fromQuery) return fromQuery;

  const pathname = String(req.url || '').split('?')[0];
  const prefix = '/api/admin/source-monitoring/';
  if (pathname.startsWith(prefix)) {
    const suffix = pathname.slice(prefix.length).replace(/\/+$/, '').toLowerCase();
    if (suffix && !suffix.includes('/')) return suffix;
  }

  if (typeof body?.action === 'string') {
    return body.action.trim().toLowerCase();
  }
  return '';
}

function sanitizeSafeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return redactSensitiveData(value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim()).slice(0, maxLen);
}

function parseJsonBody(req: VercelRequest): { ok: true; body: Record<string, any> } | { ok: false } {
  if (typeof req.body === 'string') {
    if (!req.body.trim()) return { ok: true, body: {} };
    try {
      const parsed = JSON.parse(req.body);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return { ok: true, body: parsed };
      }
      return { ok: false };
    } catch {
      return { ok: false };
    }
  }
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    return { ok: true, body: req.body as Record<string, any> };
  }
  return { ok: true, body: {} };
}

export function createAdminHandler(options?: {
  rateLimitStore?: RateLimitStore;
  repository?: ReadWriteImmigrationRepository;
}) {
  const rateLimitStore = options?.rateLimitStore ?? defaultRateLimitStore;

  async function resolveRepository(): Promise<ReadWriteImmigrationRepository | null> {
    if (options?.repository) return options.repository;
    if (!hasConfiguredAppPostgresUrl()) return null;
    try {
      return await getReadWriteRepository();
    } catch {
      return null;
    }
  }

  return async (req: VercelRequest, res: VercelResponse) => {
    applySecurityHeaders(res, { isApi: true });
    applyRestrictedCorsHeaders(
      req,
      res,
      'POST, GET, DELETE, OPTIONS',
      'Content-Type, Authorization, X-Admin-Token, X-CSRF-Token, X-Requested-With'
    );
    if (req.method === 'OPTIONS') return res.status(200).end();

    if (req.method !== 'GET' && req.method !== 'POST' && req.method !== 'DELETE') {
      return res.status(405).json({ success: false, error: 'Method not allowed' });
    }

    const adminPass = (process.env.ADMIN_PASSWORD || '').trim();
    if (!adminPass) {
      return res.status(503).json({
        success: false,
        authenticated: false,
        message: 'ADMIN_PASSWORD environment variable is not configured.'
      });
    }

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    const repo = await resolveRepository();

    // ========================================================================
    // SUB-ROUTE: /api/admin/source-monitoring (and /:action)
    // ========================================================================
    if (isSourceMonitoringRoute(req)) {
      if (req.method !== 'GET' && req.method !== 'POST') {
        return res.status(405).json({ success: false, error: 'Method not allowed' });
      }

      const auth = extractAdminAuthFromRequest(req);
      const session = verifyAdminSession(auth.token, adminPass);
      if (!session.valid || !session.payload) {
        return res.status(401).json({
          success: false,
          authenticated: false,
          error: 'Valid admin session required.'
        });
      }

      if (repo) {
        const persistentlyRevoked = await repo.isAdminSessionRevoked(session.payload.jti);
        if (persistentlyRevoked) {
          return res.status(401).json({
            success: false,
            authenticated: false,
            error: 'Admin session has been revoked.'
          });
        }
      }

      if (req.method === 'POST') {
        const csrfCheck = verifyAdminCsrfRequest(req, session.payload, auth.source);
        if (!csrfCheck.valid) {
          return res.status(403).json({
            success: false,
            error: csrfCheck.reason || 'CSRF validation failed.'
          });
        }
      }

      if (!repo) {
        return res.status(501).json({
          success: false,
          status: 'PERSISTENT_BACKEND_REQUIRED',
          error:
            'PostgreSQL persistence (NEON_APP_DATABASE_URL) is not configured; live source monitoring writes are unavailable in stateless mode.'
        });
      }

      if (req.method === 'GET') {
        try {
          const iso2Raw = getSingleQueryParam(req, 'iso2').toUpperCase();
          const iso2Filter = /^[A-Z]{2}$/.test(iso2Raw) ? iso2Raw : undefined;

          const statusRaw = getSingleQueryParam(req, 'status').toLowerCase() as VerificationQueueStatus;
          const statusFilter = ALLOWED_QUEUE_STATUSES.has(statusRaw) ? statusRaw : undefined;

          const limitRaw = Number(getSingleQueryParam(req, 'limit') || 50);
          const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(Math.floor(limitRaw), 200)) : 50;

          const [
            sources,
            retrievalHistory,
            pendingQueue,
            decisions,
            publishedHistory,
            quarantines,
            cursor,
            auditLogs
          ] = await Promise.all([
            repo.getOfficialSources({ iso2: iso2Filter, limit: 1000 }),
            repo.getSourceRetrievalHistory({ limit }),
            repo.getPendingVerificationQueue({ status: statusFilter, iso2: iso2Filter, limit }),
            repo.getVerificationDecisions({ limit }),
            repo.getPublishedVisaHistory({ iso2: iso2Filter, limit }),
            repo.getRecordQuarantines({ iso2: iso2Filter, limit }),
            repo.getSyncBatchCursor('immigration-sync'),
            repo.getAdminAuditLogs(limit)
          ]);

          return res.status(200).json({
            success: true,
            persistenceMode: 'NEON_POSTGRESQL',
            sources,
            retrievalHistory,
            pendingQueue,
            decisions,
            publishedHistory,
            quarantines,
            cursor,
            auditLogs
          });
        } catch (err) {
          return res.status(500).json({
            success: false,
            error: 'Failed to load persistent source monitoring state.'
          });
        }
      }

      // POST /api/admin/source-monitoring (or /:action)
      const parsedBody = parseJsonBody(req);
      if (!parsedBody.ok) {
        return res.status(400).json({ success: false, error: 'Invalid JSON body.' });
      }
      const body = parsedBody.body;
      const action = extractMonitoringActionFromRequest(req, body);

      if (!ALLOWED_MONITORING_ACTIONS.has(action)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid action. Allowed actions: approve, reject, quarantine, resolve-quarantine.'
        });
      }

      const adminUser =
        sanitizeSafeText(body.adminUser, 80) ||
        sanitizeSafeText(session.payload.sub, 80) ||
        'admin';

      try {
        if (action === 'resolve-quarantine') {
          const quarantineId = Number(body.quarantineId);
          if (!Number.isInteger(quarantineId) || quarantineId <= 0) {
            return res.status(400).json({
              success: false,
              error: 'A valid positive integer quarantineId is required.'
            });
          }

          const resolved = await repo.resolveRecordQuarantine(quarantineId, adminUser);
          if (!resolved) {
            return res.status(404).json({
              success: false,
              error: 'Active quarantine record not found.'
            });
          }

          return res.status(200).json({
            success: true,
            persistenceMode: 'NEON_POSTGRESQL',
            action,
            quarantineId,
            resolved: true
          });
        }

        const queueId = Number(body.queueId);
        if (!Number.isInteger(queueId) || queueId <= 0) {
          return res.status(400).json({
            success: false,
            error: 'A valid positive integer queueId is required.'
          });
        }

        const reviewerNotes = sanitizeSafeText(body.reviewerNotes, 1000);
        const versionTag = sanitizeSafeText(body.versionTag, 64) || undefined;
        const reason = sanitizeSafeText(body.reason, 500) || undefined;
        const recordKey = sanitizeSafeText(body.recordKey, 128) || undefined;

        const decisionResult = await repo.applyVerificationDecision({
          queueId,
          adminUser,
          decision: action as VerificationDecisionAction,
          reviewerNotes,
          versionTag,
          recordKey,
          reason,
          metadataJson: {
            source: 'api/admin/source-monitoring',
            jti: session.payload.jti
          }
        });

        return res.status(200).json({
          success: true,
          persistenceMode: 'NEON_POSTGRESQL',
          action,
          result: decisionResult
        });
      } catch (err: any) {
        const msg = String(err?.message || '');
        if (msg.includes('QUEUE_ITEM_NOT_FOUND')) {
          return res.status(404).json({
            success: false,
            error: 'Verification queue item not found.'
          });
        }
        return res.status(500).json({
          success: false,
          error: 'Failed to persist verification decision.'
        });
      }
    }

    // ========================================================================
    // ROOT ROUTE: /api/admin — Session Check (GET), Logout (DELETE), Login (POST)
    // ========================================================================
    if (req.method === 'GET') {
      const auth = extractAdminAuthFromRequest(req);
      const session = verifyAdminSession(auth.token, adminPass);
      if (session.valid && session.payload) {
        if (repo) {
          const persistentlyRevoked = await repo.isAdminSessionRevoked(session.payload.jti);
          if (persistentlyRevoked) {
            return res.status(401).json({
              success: false,
              authenticated: false,
              error: 'Admin session has been revoked.'
            });
          }
        }
        return res.status(200).json({
          success: true,
          authenticated: true,
          csrfToken: session.payload.csrf,
          expiresAt: session.payload.exp,
          persistenceMode: repo ? 'NEON_POSTGRESQL' : 'STATELESS_MEMORY'
        });
      }
      return res.status(401).json({ success: false, authenticated: false });
    }

    if (req.method === 'DELETE') {
      const auth = extractAdminAuthFromRequest(req);
      const session = verifyAdminSession(auth.token, adminPass);
      if (session.valid && session.payload) {
        const csrfCheck = verifyAdminCsrfRequest(req, session.payload, auth.source);
        if (!csrfCheck.valid) {
          return res.status(403).json({
            success: false,
            error: csrfCheck.reason || 'CSRF validation failed.'
          });
        }
        revokeAdminSession(auth.token, adminPass);
        if (repo) {
          try {
            await repo.revokeAdminSessionJti(
              session.payload.jti,
              new Date(session.payload.exp * 1000).toISOString()
            );
            await repo.insertAdminAuditLog({
              actor: session.payload.sub || 'admin',
              action: 'ADMIN_LOGOUT',
              targetType: 'admin_session',
              targetId: session.payload.jti,
              metadataJson: { source: auth.source }
            });
          } catch {
            // Do not block cookie clearing if audit write encounters a transient error
          }
        }
      }
      res.setHeader(
        'Set-Cookie',
        buildClearAdminSessionCookies({ isSecure: isSecureRequest(req as any) })
      );
      return res.status(200).json({ success: true, authenticated: false });
    }

    // POST login: enforce rate limiting and Origin CSRF guard
    const allowed = await enforceRateLimit(req, res, RATE_LIMIT_POLICIES.adminLogin, rateLimitStore);
    if (!allowed) return;

    const originCheck = verifyAdminCsrfRequest(req, undefined, 'none');
    if (!originCheck.valid) {
      return res.status(403).json({
        success: false,
        authenticated: false,
        message: originCheck.reason || 'Cross-origin login request rejected.'
      });
    }

    const parsedLogin = parseJsonBody(req);
    if (!parsedLogin.ok) {
      return res.status(400).json({
        success: false,
        authenticated: false,
        message: 'Invalid JSON body'
      });
    }
    const body = parsedLogin.body;

    if (verifyAdminPassword(body?.password, adminPass)) {
      const session = createAdminSession(adminPass);
      if (repo) {
        try {
          await repo.insertAdminAuditLog({
            actor: 'admin',
            action: 'ADMIN_LOGIN',
            targetType: 'admin_session',
            targetId: 'session_created',
            metadataJson: { expiresAt: session.expiresAt }
          });
        } catch {
          // Non-blocking audit log on login
        }
      }
      res.setHeader(
        'Set-Cookie',
        buildAdminSessionCookies(session, { isSecure: isSecureRequest(req as any) })
      );
      return res.status(200).json({
        success: true,
        authenticated: true,
        csrfToken: session.csrfToken,
        expiresAt: session.expiresAt
      });
    }

    return res.status(401).json({
      success: false,
      authenticated: false,
      message: 'Invalid admin password'
    });
  };
}

export default createAdminHandler();
