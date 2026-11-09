export const LOCALES = ['ar', 'he', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'ar';
export const RTL_LOCALES: readonly Locale[] = ['ar', 'he'];

export const LOCALE_META: Record<Locale, { label: string; short: string; bcp47: string }> = {
  ar: { label: 'عربي', short: 'ع', bcp47: 'ar' },
  he: { label: 'עברית', short: 'עב', bcp47: 'he-IL' },
  en: { label: 'English', short: 'EN', bcp47: 'en-GB' },
};

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
