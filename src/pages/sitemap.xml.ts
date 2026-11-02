import type { APIRoute } from 'astro';
import { appPaths, getApps, getPosts, isoDate } from '../lib/content.ts';
import { absoluteUrl } from '../lib/seo.ts';

interface UrlEntry {
  path: string;
  lastmod?: Date;
}

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Hand-built so lastmod comes from content dates and drafts are never listed. */
export const GET: APIRoute = async () => {
  const apps = (await getApps()).filter((a) => !a.data.draft);
  const posts = (await getPosts()).filter((p) => !p.data.draft);
  const entries: UrlEntry[] = [{ path: '/' }];
  for (const app of apps) {
    const paths = appPaths(app.id);
    const lastmod = app.data.updated_at;
    entries.push({ path: paths.home, lastmod });
    for (const locale of app.data.locales.filter((l) => l !== 'en')) entries.push({ path: `/${locale}/${app.id}/`, lastmod });
    entries.push({ path: paths.privacy, lastmod }, { path: paths.terms, lastmod }, { path: paths.support, lastmod });
  }
  if (posts.length > 0) entries.push({ path: '/blog/' });
  for (const post of posts) entries.push({ path: `/blog/${post.id}/`, lastmod: post.data.updated_at ?? post.data.published_at });

  const body = entries
    .map((e) => `  <url><loc>${escapeXml(absoluteUrl(e.path))}</loc>${e.lastmod ? `<lastmod>${isoDate(e.lastmod)}</lastmod>` : ''}</url>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
