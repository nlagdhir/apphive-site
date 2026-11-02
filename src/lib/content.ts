import type { MarkdownInstance } from 'astro';
import { type CollectionEntry, getCollection } from 'astro:content';

export type App = CollectionEntry<'apps'>;
export type Post = CollectionEntry<'posts'>;

/**
 * Drafts are visible in `astro dev` and in preview builds (SHOW_DRAFTS=1),
 * and hidden from production builds so nothing unreviewed goes live.
 */
export const showDrafts = import.meta.env.DEV || process.env.SHOW_DRAFTS === '1';

export async function getApps(): Promise<App[]> {
  const apps = await getCollection('apps', ({ data }) => showDrafts || !data.draft);
  return apps.sort((a, b) => a.data.name.localeCompare(b.data.name));
}

export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => showDrafts || !data.draft);
  return posts.sort((a, b) => b.data.published_at.getTime() - a.data.published_at.getTime());
}

const legalOverrides = import.meta.glob<MarkdownInstance<Record<string, unknown>>>('../content/legal/*/{privacy,terms}.md', { eager: true });

/** src/content/legal/<slug>/<kind>.md, which replaces the generated page when present. */
export function getLegalOverride(slug: string, kind: 'privacy' | 'terms'): MarkdownInstance<Record<string, unknown>> | undefined {
  return legalOverrides[`../content/legal/${slug}/${kind}.md`];
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function appPaths(slug: string) {
  return {
    home: `/${slug}/`,
    privacy: `/${slug}/privacy/`,
    terms: `/${slug}/terms/`,
    support: `/${slug}/support/`,
  };
}
