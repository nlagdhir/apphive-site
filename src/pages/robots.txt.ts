import type { APIRoute } from 'astro';
import { showDrafts } from '../lib/content.ts';
import { absoluteUrl } from '../lib/seo.ts';

export const GET: APIRoute = () => {
  // Preview builds (with drafts) must never be indexed.
  const rules = showDrafts ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl('/sitemap.xml')}\n`;
  return new Response(rules, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
