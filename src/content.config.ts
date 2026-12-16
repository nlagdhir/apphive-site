import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const feature = z.object({ title: z.string().min(1), description: z.string().min(1) });
const faqItem = z.object({ q: z.string().min(1), a: z.string().min(1) });
const locale = z.enum(['en', 'hi']);

/** Translated copy for a non-default locale (the long description stays in English). */
const translation = z.object({
  name: z.string().optional(),
  tagline: z.string().min(1),
  summary: z.string().min(1),
  features: z.array(feature).optional(),
  faq: z.array(faqItem).optional(),
});

/**
 * One file per app: src/content/apps/<slug>.md. The file name is the URL slug.
 * Written by the AppHive dashboard deploy job; see README.md for the contract.
 */
const apps = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/apps' }),
  schema: z.object({
    name: z.string().min(1),
    tagline: z.string().min(1).max(80),
    /** One or two sentences, used for the meta description and cards. */
    summary: z.string().min(1),
    /** schema.org applicationCategory, e.g. MultimediaApplication, FinanceApplication. */
    category: z.string().default('UtilitiesApplication'),
    play_url: z.url(),
    package_name: z.string().regex(/^[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)+$/),
    icon: z.string().startsWith('/'),
    /** Brand colour for the app's pages, #rrggbb. Buttons need white text to read on it. */
    accent: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
    /** Social preview image (1200×630 or Play's 1024×500 feature graphic), PNG or JPEG under public/. */
    og_image: z.string().startsWith('/').optional(),
    /** coming_soon: not public on Play yet (closed testing); pages show a label instead of a dead link. */
    play_status: z.enum(['live', 'coming_soon']).default('live'),
    screenshots: z.array(z.object({ src: z.string().startsWith('/'), alt: z.string().min(1) })).default([]),
    features: z.array(feature).min(1),
    faq: z.array(faqItem).default([]),
    locales: z.array(locale).min(1),
    /** Keys from src/lib/sdks.ts. Drives the privacy policy and must match the Play Data safety form. */
    data_collected: z.array(z.string()),
    /**
     * How analytics consent is asked. ump: Google's consent form (default; required for ads).
     * in_app: the app asks everyone its own question before analytics starts (no google-ump needed for analytics).
     */
    consent: z.enum(['ump', 'in_app']).default('ump'),
    /** What the app keeps on the device only (privacy policy). */
    on_device: z.array(z.string()).default([]),
    /** Android permissions and why (privacy policy). */
    permissions: z.array(z.object({ name: z.string(), reason: z.string() })).default([]),
    /** App-specific clauses appended to the terms. */
    terms_notes: z.array(z.string()).default([]),
    contact_email: z.email(),
    updated_at: z.coerce.date(),
    draft: z.boolean().default(false),
    i18n: z.object({ hi: translation.optional() }).default({}),
  }),
});

// Per-app legal overrides (src/content/legal/<slug>/privacy.md or terms.md)
// are plain Markdown loaded with import.meta.glob in src/lib/content.ts,
// so an empty folder does not produce collection warnings.

/** Optional blog posts targeting how-to searches. */
const posts = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1).max(170),
    published_at: z.coerce.date(),
    updated_at: z.coerce.date().optional(),
    /** Slug of a related app, shown as a call to action. */
    app: z.string().optional(),
    locale: locale.default('en'),
    draft: z.boolean().default(false),
  }),
});

export const collections = { apps, posts };
