/**
 * Locales. English is served without a prefix (/about); any other locale is served under its own
 * prefix (/ar/about). To add Arabic, see docs/ARABIC.md.
 */
export const locales = ['en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

export const direction = (locale: string): 'ltr' | 'rtl' => (locale === 'ar' ? 'rtl' : 'ltr');

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

/** Public path for a page in a given locale. */
export function localePath(locale: Locale, path = '/'): string {
  const clean = path === '/' ? '' : path;
  return locale === defaultLocale ? clean || '/' : `/${locale}${clean}`;
}
