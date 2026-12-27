/**
 * English is the full site and has no prefix (/about). Arabic and Kurdish have a homepage at /ar and /ku, and the
 * pages listed under "translated". Every other link on them leads to the English page. See docs/ARABIC.md.
 */
export const locales = ['en'] as const;
export const homeLocales = ['ar', 'ku'] as const;
export type Locale = (typeof locales)[number] | (typeof homeLocales)[number];
export const defaultLocale = 'en' satisfies Locale;

/** Pages that exist in a language besides its homepage. Each has a file under src/app and its text under content. */
export const translated: Record<(typeof homeLocales)[number], readonly string[]> = {
  ar: ['/claims', '/contact', '/iraqi-businesses', '/insurance-solutions/energy', '/insurance-solutions/oil-and-gas', '/insurance-solutions/renewable-energy', '/insurance-solutions/construction'],
  ku: [],
};

/** Each language as the language list shows it. "tag" is what browsers read: "ckb" is Sorani Kurdish. */
export const languages: readonly { locale: Locale; name: string; tag: string; dir: 'ltr' | 'rtl' }[] = [
  { locale: 'en', name: 'English', tag: 'en', dir: 'ltr' },
  { locale: 'ar', name: 'العربية', tag: 'ar', dir: 'rtl' },
  { locale: 'ku', name: 'کوردی', tag: 'ckb', dir: 'rtl' },
];
export const languageOf = (locale: Locale) => languages.find((l) => l.locale === locale)!;

/** Whether the whole site exists in this language. */
export const isLocale = (value: string): value is (typeof locales)[number] => (locales as readonly string[]).includes(value);

const pageOf = (path: string) => path.split(/[?#]/)[0] || '/';
/** Whether a page, given by its English path, exists in a language. */
export const hasPage = (locale: Locale, path: string) => isLocale(locale) || pageOf(path) === '/' || translated[locale].includes(pageOf(path));

/** Public path for a page in a given language. A page that is not translated leads to the English one. */
export function localePath(locale: Locale, path = '/'): string {
  if (isLocale(locale) || !hasPage(locale, path)) return path;
  return `/${locale}${path.startsWith('/') && pageOf(path) === '/' ? path.slice(1) : path}`;
}

/** The English path of the page being read, and where each language leads from there: the same page, or else its homepage. */
export function languageLinks(locale: Locale, pathname: string) {
  const bare = isLocale(locale) ? pathname : pathname.slice(locale.length + 1) || '/';
  return languages.map((l) => ({ ...l, href: localePath(l.locale, hasPage(l.locale, bare) ? bare : '/') }));
}
