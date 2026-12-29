import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = path.dirname(fileURLToPath(import.meta.url));

export default function handler(req: any, res: any) {
  try {
    const rawReqUrl = String(req?.url || '').toLowerCase();
    const reqPath = rawReqUrl.split('?')[0];
    const queryFile = typeof req?.query?.file === 'string' ? req.query.file.toLowerCase() : '';
    const staticChunkMatch =
      reqPath.match(/\/?(?:sitemaps-static\/)?(sitemap-static-[a-z0-9-]+\.xml)$/i) ||
      queryFile.match(/^(sitemap-static-[a-z0-9-]+\.xml)$/i);
    if (staticChunkMatch) {
      const safeFile = staticChunkMatch[1].replace(/[^a-zA-Z0-9._-]/g, '');
      const staticCandidates = [
        path.join(process.cwd(), 'public', 'sitemaps-static', safeFile),
        path.join(process.cwd(), 'dist', 'sitemaps-static', safeFile),
        path.join(currentDir, '..', 'public', 'sitemaps-static', safeFile),
        path.join(currentDir, '..', 'dist', 'sitemaps-static', safeFile),
      ];
      for (const p of staticCandidates) {
        if (fs.existsSync(p)) {
          const xml = fs.readFileSync(p, 'utf-8');
          res.setHeader('Content-Type', 'application/xml; charset=utf-8');
          res.setHeader('X-Robots-Tag', 'noindex, follow');
          res.setHeader('X-Content-Type-Options', 'nosniff');
          res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
          return res.status(200).send(xml);
        }
      }
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('X-Robots-Tag', 'noindex, follow');
      return res.status(404).send('Sitemap not found');
    }

    const isIndex = rawReqUrl.includes('index');
    const targetFileName = isIndex ? 'sitemap-index.xml' : 'sitemap.xml';
    const altIndexFileName = isIndex ? 'sitemap_index.xml' : targetFileName;

    const candidatePaths = [
      path.join(process.cwd(), 'public', targetFileName),
      path.join(process.cwd(), 'dist', targetFileName),
      path.join(currentDir, '..', 'public', targetFileName),
      path.join(currentDir, '..', 'dist', targetFileName),
      path.join(process.cwd(), targetFileName),
      ...(altIndexFileName !== targetFileName
        ? [
            path.join(process.cwd(), 'public', altIndexFileName),
            path.join(process.cwd(), 'dist', altIndexFileName),
            path.join(currentDir, '..', 'public', altIndexFileName),
            path.join(currentDir, '..', 'dist', altIndexFileName),
          ]
        : []),
    ];

    for (const p of candidatePaths) {
      if (fs.existsSync(p)) {
        const xml = fs.readFileSync(p, 'utf-8');
        res.setHeader('Content-Type', 'application/xml; charset=utf-8');
        res.setHeader('X-Robots-Tag', 'noindex, follow');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
        return res.status(200).send(xml);
      }
    }

    const baseUrl = 'https://www.visaapply.org';
    if (isIndex) {
      const indexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${baseUrl}/sitemap.xml</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
  </sitemap>
</sitemapindex>`;
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('X-Robots-Tag', 'noindex, follow');
      return res.status(200).send(indexXml);
    }

    const fallbackXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}/sitemap</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
</urlset>`;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('X-Robots-Tag', 'noindex, follow');
    return res.status(200).send(fallbackXml);
  } catch (err: any) {
    res.status(500).send('Error generating sitemap');
  }
}
