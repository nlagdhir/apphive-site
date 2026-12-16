import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { PLACEHOLDERS, siteConfig } from '../site.config.ts';
import { type AppContext, isStrict, splitFrontmatter, validateApp, validateSite } from '../src/lib/validate.ts';

const ctx = (over: Partial<AppContext> = {}): AppContext => ({
  strict: false,
  hasPrivacyOverride: false,
  publicFileExists: () => true,
  ...over,
});

const validApp = () => ({
  name: 'Demo',
  tagline: 'Does one thing well',
  summary: 'A demo app.',
  play_url: 'https://play.google.com/store/apps/details?id=com.acme.demo',
  package_name: 'com.acme.demo',
  icon: '/apps/demo/icon.svg',
  screenshots: [{ src: '/apps/demo/1.png', alt: 'Main screen' }],
  features: [{ title: 'Fast', description: 'Very fast.' }],
  faq: [{ q: 'Free?', a: 'Yes.' }],
  locales: ['en'],
  data_collected: ['firebase-crashlytics'],
  contact_email: 'help@acme.in',
  updated_at: '2026-11-02',
});

const errors = (issues: { level: string; message: string }[]) => issues.filter((i) => i.level === 'error').map((i) => i.message);

describe('validateApp', () => {
  it('accepts a complete app', () => {
    expect(validateApp('demo.md', 'demo', validApp(), ctx())).toEqual([]);
  });

  it('reports every missing required field', () => {
    const msgs = errors(validateApp('demo.md', 'demo', {}, ctx()));
    for (const field of ['name', 'tagline', 'play_url', 'package_name', 'icon', 'features', 'faq', 'locales', 'data_collected', 'contact_email', 'updated_at']) {
      expect(msgs).toContain(`missing required field "${field}"`);
    }
  });

  it('accepts the optional look and launch fields', () => {
    const app = { ...validApp(), accent: '#5b3df0', og_image: '/apps/demo/feature.png', play_status: 'coming_soon' };
    expect(errors(validateApp('demo.md', 'demo', app, ctx()))).toEqual([]);
  });

  it('rejects a bad accent, an SVG or missing og_image, and an unknown play_status', () => {
    const msgs = errors(validateApp('demo.md', 'demo', { ...validApp(), accent: 'purple', og_image: '/apps/demo/og.svg', play_status: 'beta' }, ctx())).join();
    expect(msgs).toMatch(/"accent" must be a colour/);
    expect(msgs).toMatch(/must be a PNG or JPEG/);
    expect(msgs).toMatch(/"play_status" must be/);
    const missing = errors(validateApp('demo.md', 'demo', { ...validApp(), og_image: '/apps/demo/og.png' }, ctx({ publicFileExists: (f) => f !== '/apps/demo/og.png' })));
    expect(missing.join()).toMatch(/og_image "\/apps\/demo\/og.png" not found/);
  });

  it('rejects a play_url that is not a Play details link', () => {
    const app = { ...validApp(), play_url: 'https://example.com/demo' };
    expect(errors(validateApp('demo.md', 'demo', app, ctx())).join()).toMatch(/play_url" must look like/);
  });

  it('rejects a play_url whose id differs from package_name', () => {
    const app = { ...validApp(), play_url: 'https://play.google.com/store/apps/details?id=com.acme.other' };
    expect(errors(validateApp('demo.md', 'demo', app, ctx())).join()).toMatch(/does not match package_name/);
  });

  it('accepts extra query parameters such as hl', () => {
    const app = { ...validApp(), play_url: 'https://play.google.com/store/apps/details?id=com.acme.demo&hl=hi' };
    expect(errors(validateApp('demo.md', 'demo', app, ctx()))).toEqual([]);
  });

  it('fails when the privacy page cannot be generated (unknown SDK, no override)', () => {
    const app = { ...validApp(), data_collected: ['some-tracker'] };
    expect(errors(validateApp('demo.md', 'demo', app, ctx())).join()).toMatch(/no privacy page/);
    expect(errors(validateApp('demo.md', 'demo', app, ctx({ hasPrivacyOverride: true })))).toEqual([]);
  });

  it('requires the consent SDK alongside AdMob', () => {
    const app = { ...validApp(), data_collected: ['admob'] };
    expect(errors(validateApp('demo.md', 'demo', app, ctx())).join()).toMatch(/google-ump/);
  });

  it('lets analytics use the app\'s own consent question, but never ads', () => {
    const analytics = { ...validApp(), data_collected: ['firebase-analytics'] };
    expect(errors(validateApp('demo.md', 'demo', analytics, ctx())).join()).toMatch(/google-ump/);
    expect(errors(validateApp('demo.md', 'demo', { ...analytics, consent: 'in_app' }, ctx()))).toEqual([]);
    const ads = { ...validApp(), data_collected: ['admob'], consent: 'in_app' };
    expect(errors(validateApp('demo.md', 'demo', ads, ctx())).join()).toMatch(/google-ump/);
    expect(errors(validateApp('demo.md', 'demo', { ...validApp(), consent: 'popup' }, ctx())).join()).toMatch(/"consent"/);
  });

  it('requires translated copy for each extra locale', () => {
    const app = { ...validApp(), locales: ['en', 'hi'] };
    expect(errors(validateApp('demo.md', 'demo', app, ctx())).join()).toMatch(/i18n\.hi/);
    const translated = { ...app, i18n: { hi: { tagline: 'एक काम', summary: 'डेमो ऐप' } } };
    expect(errors(validateApp('demo.md', 'demo', translated, ctx()))).toEqual([]);
  });

  it('rejects reserved slugs and missing public files', () => {
    expect(errors(validateApp('blog.md', 'blog', validApp(), ctx())).join()).toMatch(/reserved/);
    expect(errors(validateApp('demo.md', 'demo', validApp(), ctx({ publicFileExists: () => false }))).join()).toMatch(/not found in public/);
  });

  it('treats placeholder package and email as warnings, and as errors in strict mode', () => {
    const app = { ...validApp(), package_name: 'com.yourbrand.demo', play_url: 'https://play.google.com/store/apps/details?id=com.yourbrand.demo', contact_email: 'support@example.com' };
    const loose = validateApp('demo.md', 'demo', app, ctx());
    expect(errors(loose)).toEqual([]);
    expect(loose.filter((i) => i.level === 'warning')).toHaveLength(2);
    expect(errors(validateApp('demo.md', 'demo', app, ctx({ strict: true })))).toHaveLength(2);
    // Drafts are never published, so their placeholders do not block a release.
    expect(errors(validateApp('demo.md', 'demo', { ...app, draft: true }, ctx({ strict: true })))).toEqual([]);
  });
});

describe('validateSite', () => {
  it('warns about the placeholder publisher id, and errors only in strict mode', () => {
    const placeholder = { ...siteConfig, publisherId: PLACEHOLDERS.publisherId };
    const loose = validateSite(placeholder, PLACEHOLDERS, { strict: false });
    expect(errors(loose)).toEqual([]);
    expect(loose.map((i) => i.message).join()).toMatch(/pub-XXXXXXXXXXXXXXXX/);
    const strict = validateSite(placeholder, PLACEHOLDERS, { strict: true });
    expect(errors(strict).join()).toMatch(/publisherId is the placeholder/);
  });

  it('passes strict mode with real values and a matching CNAME', () => {
    const real = { ...siteConfig, brand: 'Acme', domain: 'apps.acme.in', publisherId: 'pub-1234567890123456', contactEmail: 'hi@acme.in', legalName: 'Acme Labs', jurisdictionCity: 'Pune' };
    expect(validateSite(real, PLACEHOLDERS, { strict: true, cname: 'apps.acme.in\n' })).toEqual([]);
    expect(errors(validateSite(real, PLACEHOLDERS, { strict: true, cname: 'example.com' })).join()).toMatch(/CNAME/);
  });

  it('rejects a malformed publisher id even outside strict mode', () => {
    expect(errors(validateSite({ ...siteConfig, publisherId: 'ca-app-pub-123' }, PLACEHOLDERS, { strict: false })).join()).toMatch(/16 digits/);
  });
});

describe('isStrict', () => {
  it('needs both NODE_ENV=production and STRICT=1', () => {
    expect(isStrict({ NODE_ENV: 'production', STRICT: '1' })).toBe(true);
    expect(isStrict({ NODE_ENV: 'production' })).toBe(false);
    expect(isStrict({ STRICT: '1' })).toBe(false);
  });
});

describe('shipped example apps', () => {
  for (const slug of ['imagelite', 'expense-calculator']) {
    it(`${slug}.md has valid frontmatter and is a draft`, () => {
      const parts = splitFrontmatter(readFileSync(new URL(`../src/content/apps/${slug}.md`, import.meta.url), 'utf8'));
      expect(parts).not.toBeNull();
      const data = parse(parts!.frontmatter) as Record<string, unknown>;
      expect(errors(validateApp(`${slug}.md`, slug, data, ctx()))).toEqual([]);
      expect(data.draft).toBe(true);
    });
  }
});
