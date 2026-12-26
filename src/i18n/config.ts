/**
 * English is the full site and has no prefix (/about). Arabic and Kurdish have a homepage only, at /ar and /ku, and
 * their links lead to the English pages. To translate more pages, see docs/ARABIC.md.
 */
export const locales = ['en'] as const;
export const homeLocales = ['ar', 'ku'] as const;
export type Locale = (typeof locales)[number] | (typeof homeLocales)[number];
export const defaultLocale = 'en' satisfies Locale;

/** Each homepage as the language list shows it. "tag" is what browsers read: "ckb" is Sorani Kurdish. */
export const languages: readonly { locale: Locale; name: string; tag: string; dir: 'ltr' | 'rtl' }[] = [
  { locale: 'en', name: 'English', tag: 'en', dir: 'ltr' },
  { locale: 'ar', name: 'العربية', tag: 'ar', dir: 'rtl' },
  { locale: 'ku', name: 'کوردی', tag: 'ckb', dir: 'rtl' },
];
export const languageOf = (locale: Locale) => languages.find((l) => l.locale === locale)!;

/** Whether the whole site exists in this language. */
export const isLocale = (value: string): value is (typeof locales)[number] => (locales as readonly string[]).includes(value);

/** Public path for a page in a given language. A page that is not translated leads to the English one. */
export function localePath(locale: Locale, path = '/'): string {
  if (isLocale(locale)) return path;
  return path === '/' || path.startsWith('/#') ? `/${locale}${path.slice(1)}` : path;
}
