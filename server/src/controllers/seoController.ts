import type { Request, Response } from 'express';
import { Project } from '../models/Project.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getSitemapXml = asyncHandler(async (_req: Request, res: Response) => {
  const baseUrl = env.PUBLIC_SITE_URL.replace(/\/$/, '');
  const projects = await Project.find({ isPublished: true }).select('slug updatedAt').lean();

  const staticPaths = [
    { path: '/', priority: '1.0', changefreq: 'weekly' },
    { path: '/a-propos', priority: '0.8', changefreq: 'monthly' },
    { path: '/formation', priority: '0.7', changefreq: 'monthly' },
    { path: '/competences', priority: '0.8', changefreq: 'monthly' },
    { path: '/experiences', priority: '0.8', changefreq: 'monthly' },
    { path: '/projets', priority: '0.9', changefreq: 'weekly' },
    { path: '/contact', priority: '0.8', changefreq: 'monthly' },
  ];

  const urls = [
    ...staticPaths.map(
      (item) => `  <url>
    <loc>${baseUrl}${item.path}</loc>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`,
    ),
    ...projects.map(
      (project) => `  <url>
    <loc>${baseUrl}/projets/${project.slug}</loc>
    <lastmod>${new Date(project.updatedAt).toISOString().split('T')[0]}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.85</priority>
  </url>`,
    ),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

  res.header('Content-Type', 'application/xml; charset=utf-8');
  res.send(xml);
});

export const getRobotsTxt = (_req: Request, res: Response): void => {
  const baseUrl = env.PUBLIC_SITE_URL.replace(/\/$/, '');
  res.header('Content-Type', 'text/plain; charset=utf-8');
  res.send(`User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/admin

Sitemap: ${baseUrl}/sitemap.xml
`);
};
