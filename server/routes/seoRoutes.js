import express from 'express';
import Blog from '../models/Blog.js';
import { isDbConnected } from '../config/db.js';
import { mockBlogs } from '../utils/mockStore.js';

const router = express.Router();

const STATIC_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/about', changefreq: 'monthly', priority: '0.8' },
  { path: '/services', changefreq: 'weekly', priority: '0.9' },
  { path: '/products', changefreq: 'weekly', priority: '0.9' },
  { path: '/projects', changefreq: 'weekly', priority: '0.9' },
  { path: '/gallery', changefreq: 'weekly', priority: '0.8' },
  { path: '/blogs', changefreq: 'daily', priority: '0.8' },
  { path: '/quote', changefreq: 'monthly', priority: '0.8' },
  { path: '/contact', changefreq: 'monthly', priority: '0.8' },
  { path: '/privacy', changefreq: 'yearly', priority: '0.3' },
  { path: '/terms', changefreq: 'yearly', priority: '0.3' },
];

const escapeXml = (str) =>
  String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const resolveOrigin = (req) => {
  const forwardedProto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https')
    .split(',')[0]
    .trim();
  const forwardedHost = String(req.headers['x-forwarded-host'] || req.get('host') || '')
    .split(',')[0]
    .trim();

  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`.replace(/\/+$/, '');
  }

  return (
    process.env.SITE_URL ||
    process.env.RENDER_EXTERNAL_URL ||
    'https://rs-vishwakarma.onrender.com'
  ).replace(/\/+$/, '');
};

const formatLastMod = (dateInput) => {
  if (!dateInput) return null;
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().split('T')[0];
};

router.get('/robots.txt', (req, res) => {
  const origin = resolveOrigin(req);
  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n');

  res.type('text/plain; charset=utf-8').send(body);
});

router.get('/sitemap.xml', async (req, res) => {
  const origin = resolveOrigin(req);
  const today = new Date().toISOString().split('T')[0];

  let publishedBlogs = [];
  try {
    if (isDbConnected()) {
      publishedBlogs = await Blog.find({ published: true })
        .select('_id slug updatedAt createdAt')
        .lean();
    } else {
      publishedBlogs = mockBlogs.filter((b) => b.published !== false);
    }
  } catch {
    publishedBlogs = mockBlogs.filter((b) => b.published !== false);
  }

  const staticEntries = STATIC_ROUTES.map(
    ({ path, changefreq, priority }) => `  <url>
    <loc>${escapeXml(`${origin}${path}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
  );

  const blogEntries = publishedBlogs.map((blog) => {
    const slugOrId = encodeURIComponent(blog.slug || blog._id);
    const lastmod = formatLastMod(blog.updatedAt || blog.createdAt) || today;
    return `  <url>
    <loc>${escapeXml(`${origin}/blogs/${slugOrId}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`;
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...staticEntries,
    ...blogEntries,
    '</urlset>',
    '',
  ].join('\n');

  res.type('application/xml; charset=utf-8').send(xml);
});

export default router;
