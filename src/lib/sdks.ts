/**
 * Registry of third-party SDKs an app can list in `data_collected`.
 * The privacy policy template renders one row per listed SDK, so every SDK
 * an app ships MUST be here (and must match the Play Data safety form).
 *
 * Add a new SDK here before listing it in an app's frontmatter; the
 * validator rejects unknown keys unless the app has a privacy override.
 */
export interface SdkInfo {
  name: string;
  provider: string;
  /** What leaves the device. */
  data: string;
  /** Why it is collected. */
  purpose: string;
  /** How long it is kept. */
  retention: string;
  /** GDPR legal basis. */
  gdprBasis: string;
  /** Provider's privacy information. */
  policyUrl: string;
  /** True for SDKs that serve or measure ads (turns on the ads section). */
  ads: boolean;
}

export const SDKS = {
  'firebase-analytics': {
    name: 'Google Analytics for Firebase',
    provider: 'Google',
    data: 'App instance ID, device model, Android version, app version, language, approximate location (country or region, derived from the IP address) and usage events such as screens opened and features used. The advertising ID is included only when you allow ad personalisation.',
    purpose: 'To understand which features people use and which screens cause problems, so we can improve the app.',
    retention: 'Event data is kept for up to 14 months and then deleted automatically.',
    gdprBasis: 'Consent, asked for in the consent form (EEA and UK).',
    policyUrl: 'https://firebase.google.com/support/privacy',
    ads: false,
  },
  'firebase-crashlytics': {
    name: 'Firebase Crashlytics',
    provider: 'Google',
    data: 'Crash reports: the stack trace, device model, Android version, app version, free memory and storage at the time of the crash, and a random Crashlytics installation ID. Crash reports never contain your photos, files or entries.',
    purpose: 'To find and fix crashes.',
    retention: 'Crash reports are kept for 90 days.',
    gdprBasis: 'Legitimate interests in keeping the app stable and secure.',
    policyUrl: 'https://firebase.google.com/support/privacy',
    ads: false,
  },
  admob: {
    name: 'Google AdMob',
    provider: 'Google',
    data: 'Advertising ID, IP address (used to estimate your approximate location), device model, Android version, and how you interact with ads. With your consent this is used for personalised ads; without it, Google shows non-personalised ads and uses the data only for delivery, measurement and fraud prevention.',
    purpose: 'To show ads that keep the app free, measure them and prevent ad fraud.',
    retention: "Kept by Google under Google's own retention policies.",
    gdprBasis: 'Consent for personalised ads (EEA and UK); legitimate interests for non-personalised ads and fraud prevention.',
    policyUrl: 'https://policies.google.com/technologies/partner-sites',
    ads: true,
  },
  'google-ump': {
    name: 'Google User Messaging Platform',
    provider: 'Google',
    data: 'Your consent choices (stored on your device) and your IP address, used once to check whether you are in a region where consent is required.',
    purpose: 'To ask for, store and let you change your ad and analytics consent.',
    retention: 'Your choices stay on your device until you change them or uninstall the app.',
    gdprBasis: 'Legal obligation to collect and record consent.',
    policyUrl: 'https://policies.google.com/privacy',
    ads: false,
  },
} as const satisfies Record<string, SdkInfo>;

export type SdkKey = keyof typeof SDKS;

export const KNOWN_SDKS = Object.keys(SDKS) as SdkKey[];

export function isKnownSdk(key: string): key is SdkKey {
  return Object.hasOwn(SDKS, key);
}
