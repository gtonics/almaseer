import type { Metadata } from 'next';
import shareImages from './share-images.json';
import { hasPage, languages as all, localePath, type Locale } from '@/i18n/config';

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.al-maseer.com').replace(/\/$/, '');
export const absolute = (path: string) => (path === '/' ? siteUrl : `${siteUrl}${path}`);

/**
 * Where a shared link finds its preview. Until www.al-maseer.com leads to this site, that is the Vercel address, because
 * the old website does not have these pages or pictures. Vercel changes the value once the domain is added to the project.
 */
const host = process.env.VERCEL_ENV === 'preview' ? process.env.VERCEL_BRANCH_URL : process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const shareUrl = host ? `https://${host}` : siteUrl;

type Input = { locale: Locale; path: string; title: string; description: string; index?: boolean };

export function pageMetadata({ locale, path, title, description, index = true }: Input): Metadata {
  const url = absolute(localePath(locale, path));
  const languages =
    // Search engines know Kurdish as "ku".
    all.filter((l) => hasPage(l.locale, path));
  const alternates = languages.length > 1 ? { ...Object.fromEntries(languages.map((l) => [l.locale, absolute(localePath(l.locale, path))])), 'x-default': absolute(path) } : undefined;
  // Search results cut titles at around 60 characters, so longer ones get the shorter name.
  const brand = title.length > 42 ? 'Almaseer' : 'Almaseer Insurance';
  const own = { en: 'Almaseer', ar: 'المصير للتأمين', ku: 'ئەلمەسیر بۆ بیمە' }[locale];
  const full = title.includes(own) ? title : locale !== 'en' ? `${title} | ${own}` : `${title} | ${brand}`;
  // Drawn by scripts/share-images.py. A page without its own picture uses the general one.
  const picture = (shareImages as Record<string, string>)[localePath(locale, path)] ?? '/og.jpg';
  const images = [{ url: `${shareUrl}${picture}`, type: 'image/jpeg', width: 1200, height: 630, alt: title }];
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: url, languages: alternates },
    openGraph: { type: 'website', siteName: 'Almaseer Insurance', title: full, description, url: `${shareUrl}${localePath(locale, path)}`, locale, images },
    twitter: { card: 'summary_large_image', title: full, description, images: images.map((i) => i.url) },
    robots: index ? undefined : { index: false, follow: true },
  };
}
