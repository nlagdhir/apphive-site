/**
 * Site-wide settings. This is the ONLY place to put the brand, domain,
 * AdMob publisher id and contact details.
 *
 * Every value marked PLACEHOLDER must be replaced by the owner before the
 * site goes live. `STRICT=1 NODE_ENV=production npm run validate` fails while
 * any placeholder is left (see src/lib/validate.ts).
 */

/** Exact placeholder values, used by the validator to detect unfilled config. */
export const PLACEHOLDERS = {
  brand: 'YourBrand',
  domain: 'example.com',
  publisherId: 'pub-XXXXXXXXXXXXXXXX',
  contactEmail: 'support@example.com',
  legalName: 'YourBrand (owner legal name)',
  jurisdictionCity: 'YourCity',
  /** Package names containing this segment are treated as placeholders. */
  packageSegment: 'yourbrand',
} as const;

export interface SiteConfig {
  /** Public brand / developer name shown in the header and on Play. */
  brand: string;
  /** Bare domain, no scheme, no trailing slash. Must match public/CNAME. */
  domain: string;
  /** AdMob publisher id, `pub-` followed by 16 digits. */
  publisherId: string;
  /** Default contact address (footer, legal pages). */
  contactEmail: string;
  /** Legal name of the person or company responsible for the apps (data controller / Data Fiduciary). */
  legalName: string;
  /** Country whose law governs the terms. */
  country: string;
  /** City whose courts have jurisdiction under the terms. */
  jurisdictionCity: string;
  /** Default locale (BCP 47). App pages also render under /<locale>/ for each extra locale the app lists. */
  defaultLocale: 'en';
  /** Locales the site has UI strings for. */
  supportedLocales: readonly ('en' | 'hi')[];
  /** Currency for the free-app Offer in JSON-LD. */
  currency: string;
  /** Extra app-ads.txt lines for other ad networks (one record per line). */
  appAdsExtraLines: readonly string[];
}

export const siteConfig: SiteConfig = {
  brand: PLACEHOLDERS.brand, // PLACEHOLDER
  domain: PLACEHOLDERS.domain, // PLACEHOLDER
  publisherId: PLACEHOLDERS.publisherId, // PLACEHOLDER: AdMob > Settings > Account information
  contactEmail: PLACEHOLDERS.contactEmail, // PLACEHOLDER
  legalName: PLACEHOLDERS.legalName, // PLACEHOLDER
  country: 'India',
  jurisdictionCity: PLACEHOLDERS.jurisdictionCity, // PLACEHOLDER
  defaultLocale: 'en',
  supportedLocales: ['en', 'hi'],
  currency: 'INR',
  appAdsExtraLines: [],
};

/** Absolute site origin, e.g. https://example.com */
export const siteUrl = `https://${siteConfig.domain}`;
