import { siteConfig, siteUrl } from '../../site.config.ts';

export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl).href;
}

export interface SoftwareApplicationInput {
  name: string;
  description: string;
  category: string;
  pageUrl: string;
  playUrl: string;
  icon: string;
  screenshots: string[];
  locales: string[];
  updatedAt: Date;
}

/** schema.org SoftwareApplication for an app landing page. No ratings: we never invent them. */
export function softwareApplicationJsonLd(app: SoftwareApplicationInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: app.name,
    description: app.description,
    applicationCategory: app.category,
    operatingSystem: 'Android',
    url: app.pageUrl,
    installUrl: app.playUrl,
    downloadUrl: app.playUrl,
    image: absoluteUrl(app.icon),
    ...(app.screenshots.length > 0 ? { screenshot: app.screenshots.map(absoluteUrl) } : {}),
    inLanguage: app.locales,
    dateModified: app.updatedAt.toISOString().slice(0, 10),
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: siteConfig.currency },
    publisher: { '@type': 'Organization', name: siteConfig.brand, url: siteUrl },
  };
}

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.brand,
    url: siteUrl,
    email: siteConfig.contactEmail,
  };
}

/** Serialise JSON-LD safely for an inline <script> (no </script> breakout). */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
