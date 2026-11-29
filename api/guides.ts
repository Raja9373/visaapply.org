import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  DEFAULT_PUBLISHED_GUIDES,
  isCanonicalPublishedGuideSlug,
} from '../src/data/defaultArticles.js';
import { applyRestrictedCorsHeaders } from '../src/utils/authSecurity.js';
import { applySecurityHeaders } from '../src/utils/securityHardening.js';

export default (req: VercelRequest, res: VercelResponse) => {
  applySecurityHeaders(res, { isApi: true });
  applyRestrictedCorsHeaders(req, res, 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method && req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const published = DEFAULT_PUBLISHED_GUIDES.filter(
    (g) => isCanonicalPublishedGuideSlug(g.slug) && g.editorialStatus === 'published'
  );
  return res.status(200).json({
    published,
    drafts: [],
    total: published.length,
  });
};
