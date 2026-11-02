export type Locale = 'en' | 'hi';

const strings = {
  en: {
    getOnPlay: 'Get it on Google Play',
    features: 'Features',
    screenshots: 'Screenshots',
    faq: 'Frequently asked questions',
    privacy: 'Privacy policy',
    terms: 'Terms of use',
    support: 'Support',
    lastUpdated: 'Last updated',
    otherLanguage: 'हिन्दी में पढ़ें',
    legalInEnglish: 'Legal pages are in English.',
    apps: 'Apps',
    blog: 'Guides',
    contact: 'Contact',
  },
  hi: {
    getOnPlay: 'Google Play पर पाएं',
    features: 'खूबियां',
    screenshots: 'स्क्रीनशॉट',
    faq: 'अक्सर पूछे जाने वाले सवाल',
    privacy: 'गोपनीयता नीति (अंग्रेज़ी)',
    terms: 'उपयोग की शर्तें (अंग्रेज़ी)',
    support: 'सहायता (अंग्रेज़ी)',
    lastUpdated: 'अंतिम अपडेट',
    otherLanguage: 'Read in English',
    legalInEnglish: 'कानूनी पेज अंग्रेज़ी में हैं।',
    apps: 'ऐप्स',
    blog: 'गाइड',
    contact: 'संपर्क',
  },
} as const satisfies Record<Locale, Record<string, string>>;

export type UiKey = keyof (typeof strings)['en'];

export function t(locale: Locale, key: UiKey): string {
  return strings[locale][key];
}

export const ogLocale: Record<Locale, string> = { en: 'en_IN', hi: 'hi_IN' };
