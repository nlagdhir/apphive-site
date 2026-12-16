/**
 * Frontmatter and config validation shared by `npm run validate` and the tests.
 * Pure functions only (no fs, no astro:content) so Node can run this file
 * directly with type stripping.
 *
 * The Astro schema in src/content.config.ts checks types at build time; this
 * validator adds the release rules Play and AdMob care about.
 */
import { PUBLISHER_ID_PATTERN } from './app-ads.ts';
import { isKnownSdk } from './sdks.ts';

export type Level = 'error' | 'warning';

export interface Issue {
  file: string;
  level: Level;
  message: string;
}

export interface AppContext {
  /** Strict release mode: placeholders become errors. */
  strict: boolean;
  /** Whether src/content/legal/<slug>/privacy.md exists. */
  hasPrivacyOverride: boolean;
  /** Whether a path under public/ exists (for icon and screenshots). */
  publicFileExists: (publicPath: string) => boolean;
}

/** First path segments the site itself uses; an app slug must not take them. */
export const RESERVED_SLUGS = ['blog', 'hi', 'en', 'apps', 'assets', '_astro', 'app-ads.txt', 'robots.txt', 'sitemap.xml', '404'];

export const REQUIRED_APP_FIELDS = [
  'name',
  'tagline',
  'play_url',
  'package_name',
  'icon',
  'features',
  'faq',
  'locales',
  'data_collected',
  'contact_email',
  'updated_at',
] as const;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PACKAGE = /^[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)+$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const PLAY_URL = /^https:\/\/play\.google\.com\/store\/apps\/details\?id=([A-Za-z0-9_.]+)(?:&[A-Za-z0-9_=.-]+)*$/;
const SUPPORTED_LOCALES = ['en', 'hi'];

export function isStrict(env: Record<string, string | undefined>): boolean {
  return env.NODE_ENV === 'production' && env.STRICT === '1';
}

/** Split a markdown file into its YAML frontmatter text and body. */
export function splitFrontmatter(source: string): { frontmatter: string; body: string } | null {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (!match) return null;
  return { frontmatter: match[1], body: match[2] };
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function dateString(value: unknown): string | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  if (typeof value === 'string' && DATE.test(value) && !Number.isNaN(Date.parse(value))) return value;
  return null;
}

export function validateApp(file: string, slug: string, data: Record<string, unknown>, ctx: AppContext): Issue[] {
  const issues: Issue[] = [];
  const error = (message: string) => issues.push({ file, level: 'error', message });
  // Placeholders block strict release builds, except in drafts (which are never published).
  const placeholderLevel: Level = ctx.strict && data.draft !== true ? 'error' : 'warning';
  const placeholder = (message: string) => issues.push({ file, level: placeholderLevel, message });

  if (!SLUG.test(slug)) error(`slug "${slug}" must be lowercase letters, digits and single hyphens`);
  if (RESERVED_SLUGS.includes(slug)) error(`slug "${slug}" is reserved by the site`);

  for (const field of REQUIRED_APP_FIELDS) {
    const value = data[field];
    if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
      error(`missing required field "${field}"`);
    }
  }

  for (const field of ['name', 'tagline', 'icon'] as const) {
    if (data[field] !== undefined && !isNonEmptyString(data[field])) error(`"${field}" must be a non-empty string`);
  }
  if (isNonEmptyString(data.tagline) && data.tagline.length > 80) error('"tagline" must be 80 characters or fewer');

  // package_name and play_url
  const pkg = data.package_name;
  if (pkg !== undefined) {
    if (typeof pkg !== 'string' || !PACKAGE.test(pkg)) {
      error(`"package_name" "${String(pkg)}" is not a valid Android application id (e.g. com.brand.app)`);
    } else if (pkg.split('.').includes('yourbrand') || pkg.split('.').includes('example')) {
      placeholder(`"package_name" "${pkg}" still uses a placeholder brand segment`);
    }
  }
  const playUrl = data.play_url;
  if (playUrl !== undefined) {
    const m = typeof playUrl === 'string' ? PLAY_URL.exec(playUrl) : null;
    if (!m) {
      error(`"play_url" must look like https://play.google.com/store/apps/details?id=<package_name>`);
    } else if (typeof pkg === 'string' && m[1] !== pkg) {
      error(`"play_url" id "${m[1]}" does not match package_name "${pkg}"`);
    }
  }

  // contact
  const email = data.contact_email;
  if (email !== undefined) {
    if (typeof email !== 'string' || !EMAIL.test(email)) error(`"contact_email" "${String(email)}" is not an email address`);
    else if (email.endsWith('@example.com')) placeholder(`"contact_email" "${email}" is a placeholder`);
  }

  if (data.updated_at !== undefined && dateString(data.updated_at) === null) {
    error('"updated_at" must be a date in YYYY-MM-DD form');
  }

  // icon and screenshots must exist under public/
  if (isNonEmptyString(data.icon)) {
    if (!data.icon.startsWith('/')) error('"icon" must be an absolute path under public/, e.g. /apps/<slug>/icon.svg');
    else if (!ctx.publicFileExists(data.icon)) error(`icon "${data.icon}" not found in public/`);
  }
  if (data.screenshots !== undefined) {
    if (!Array.isArray(data.screenshots)) error('"screenshots" must be a list');
    else
      data.screenshots.forEach((shot, i) => {
        const src = typeof shot === 'string' ? shot : (shot as { src?: unknown } | null)?.src;
        if (!isNonEmptyString(src)) error(`screenshots[${i}] needs a "src"`);
        else if (!ctx.publicFileExists(src)) error(`screenshot "${src}" not found in public/`);
        if (typeof shot === 'object' && shot !== null && !isNonEmptyString((shot as { alt?: unknown }).alt)) {
          error(`screenshots[${i}] needs "alt" text`);
        }
      });
  }

  // look and launch state
  if (data.accent !== undefined && (typeof data.accent !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(data.accent))) {
    error('"accent" must be a colour like #5b3df0');
  }
  if (data.og_image !== undefined) {
    if (!isNonEmptyString(data.og_image) || !data.og_image.startsWith('/')) error('"og_image" must be an absolute path under public/');
    else if (!/\.(png|jpe?g)$/i.test(data.og_image)) error('"og_image" must be a PNG or JPEG (social networks ignore SVG)');
    else if (!ctx.publicFileExists(data.og_image)) error(`og_image "${data.og_image}" not found in public/`);
  }
  if (data.play_status !== undefined && data.play_status !== 'live' && data.play_status !== 'coming_soon') {
    error('"play_status" must be "live" or "coming_soon"');
  }

  // features and faq
  if (data.features !== undefined) {
    if (!Array.isArray(data.features) || data.features.length === 0) error('"features" must be a non-empty list');
    else
      data.features.forEach((f, i) => {
        const item = f as { title?: unknown; description?: unknown } | null;
        if (!isNonEmptyString(item?.title) || !isNonEmptyString(item?.description)) {
          error(`features[${i}] needs "title" and "description"`);
        }
      });
  }
  if (data.faq !== undefined) {
    if (!Array.isArray(data.faq)) error('"faq" must be a list');
    else
      data.faq.forEach((f, i) => {
        const item = f as { q?: unknown; a?: unknown } | null;
        if (!isNonEmptyString(item?.q) || !isNonEmptyString(item?.a)) error(`faq[${i}] needs "q" and "a"`);
      });
  }

  // locales
  if (data.locales !== undefined) {
    if (!Array.isArray(data.locales) || !data.locales.includes('en')) {
      error('"locales" must be a list that includes "en"');
    } else {
      for (const locale of data.locales) {
        if (!SUPPORTED_LOCALES.includes(String(locale))) error(`locale "${String(locale)}" has no UI strings (supported: ${SUPPORTED_LOCALES.join(', ')})`);
        else if (locale !== 'en') {
          const tr = (data.i18n as Record<string, { tagline?: unknown; summary?: unknown }> | undefined)?.[locale];
          if (!isNonEmptyString(tr?.tagline) || !isNonEmptyString(tr?.summary)) {
            error(`locale "${locale}" is listed but i18n.${locale}.tagline and i18n.${locale}.summary are missing`);
          }
        }
      }
    }
  }

  // data_collected: every SDK must be known, or the privacy policy cannot be generated
  if (data.data_collected !== undefined) {
    if (!Array.isArray(data.data_collected)) {
      error('"data_collected" must be a list of SDK keys (use [] for none)');
    } else {
      const unknown = data.data_collected.filter((k) => !isKnownSdk(String(k)));
      if (unknown.length > 0 && !ctx.hasPrivacyOverride) {
        error(
          `no privacy page: unknown SDK(s) ${unknown.map((k) => `"${String(k)}"`).join(', ')} in data_collected; add them to src/lib/sdks.ts or write src/content/legal/${slug}/privacy.md`,
        );
      }
      const keys = data.data_collected.map(String);
      if (data.consent !== undefined && data.consent !== 'ump' && data.consent !== 'in_app') {
        error('"consent" must be "ump" or "in_app"');
      }
      // Ads always need Google's consent form; analytics may use the app's own question instead.
      const consentSdkFor = data.consent === 'in_app' ? ['admob'] : ['admob', 'firebase-analytics'];
      for (const needsConsent of consentSdkFor) {
        if (keys.includes(needsConsent) && !keys.includes('google-ump')) {
          error(`"data_collected" lists ${needsConsent} without google-ump (the consent SDK is required for ads and analytics)`);
        }
      }
    }
  }

  if (data.draft === true) {
    issues.push({ file, level: 'warning', message: 'draft: true, so this app is hidden from production builds' });
  }

  return issues;
}

export interface SiteInput {
  brand: string;
  domain: string;
  publisherId: string;
  contactEmail: string;
  legalName: string;
  jurisdictionCity: string;
}

export function validateSite(
  config: SiteInput,
  placeholders: SiteInput,
  opts: { strict: boolean; cname?: string | null },
): Issue[] {
  const file = 'site.config.ts';
  const issues: Issue[] = [];
  const placeholder = (message: string) => issues.push({ file, level: opts.strict ? 'error' : 'warning', message });

  if (!PUBLISHER_ID_PATTERN.test(config.publisherId)) {
    issues.push({ file, level: 'error', message: `publisherId "${config.publisherId}" must be pub- followed by 16 digits` });
  } else if (config.publisherId === placeholders.publisherId) {
    placeholder('publisherId is the placeholder pub-XXXXXXXXXXXXXXXX; app-ads.txt would not authorise any ads');
  }
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(config.domain)) {
    issues.push({ file, level: 'error', message: `domain "${config.domain}" must be a bare host name like apps.example.in` });
  }
  if (!EMAIL.test(config.contactEmail)) {
    issues.push({ file, level: 'error', message: `contactEmail "${config.contactEmail}" is not an email address` });
  }

  const keys = ['brand', 'domain', 'contactEmail', 'legalName', 'jurisdictionCity'] as const;
  for (const key of keys) {
    if (config[key] === placeholders[key]) placeholder(`${key} is still the placeholder "${placeholders[key]}"`);
  }

  if (opts.cname !== undefined && opts.cname !== null && opts.cname.trim() !== config.domain) {
    placeholder(`public/CNAME ("${opts.cname.trim()}") does not match domain "${config.domain}"`);
  }
  return issues;
}
