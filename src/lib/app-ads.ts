/** Google's certification authority id for AdMob / Ad Manager seller records. */
export const GOOGLE_CERT_AUTHORITY_ID = 'f08c47fec0942fa0';

/** `pub-` + 16 digits, or the all-X placeholder so unconfigured builds still pass. */
export const PUBLISHER_ID_PATTERN = /^pub-(\d{16}|X{16})$/;

export interface AppAdsInput {
  publisherId: string;
  domain: string;
  extraLines?: readonly string[];
}

/**
 * Build the app-ads.txt body (IAB spec). AdMob crawls
 * https://<developer website>/app-ads.txt, where the developer website is the
 * one entered on each app's Play store listing.
 */
export function buildAppAdsTxt({ publisherId, domain, extraLines = [] }: AppAdsInput): string {
  const id = publisherId.trim();
  if (!PUBLISHER_ID_PATTERN.test(id)) {
    throw new Error(`Invalid AdMob publisher id "${publisherId}": expected pub- followed by 16 digits`);
  }
  const extras = extraLines.map((line) => line.trim()).filter((line) => line.length > 0);
  for (const line of extras) {
    if (!line.startsWith('#') && line.split(',').length < 3) {
      throw new Error(`Invalid app-ads.txt record "${line}": expected "domain, account id, relationship[, cert id]"`);
    }
  }
  const lines = [
    `# app-ads.txt for ${domain}, generated from site.config.ts`,
    `google.com, ${id}, DIRECT, ${GOOGLE_CERT_AUTHORITY_ID}`,
    ...extras,
  ];
  return lines.join('\n') + '\n';
}
