import type { Metadata } from 'next';
import { defaultLocale, localePath, locales, type Locale } from '@/i18n/config';

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.al-maseer.com').replace(/\/$/, '');
export const absolute = (path: string) => (path === '/' ? siteUrl : `${siteUrl}${path}`);

type Input = { locale: Locale; path: string; title: string; description: string; image?: string | null; index?: boolean };

export function pageMetadata({ locale, path, title, description, image, index = true }: Input): Metadata {
  const url = absolute(localePath(locale, path));
  const languages =
    locales.length > 1
      ? {
          ...Object.fromEntries(locales.map((l) => [l, absolute(localePath(l, path))])),
          'x-default': absolute(localePath(defaultLocale, path)),
        }
      : undefined;
  // Search results cut titles at around 60 characters, so longer ones get the shorter name.
  const brand = title.length > 42 ? 'Al Maseer' : 'Al Maseer Insurance';
  const full = title.includes('Al Maseer') ? title : `${title} | ${brand}`;
  const images = [image ? { url: image, alt: '' } : { url: '/og.jpg', width: 1200, height: 630, alt: 'Al Maseer Insurance' }];
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: url, languages },
    openGraph: { type: 'website', siteName: 'Al Maseer Insurance', title: full, description, url, locale, images },
    twitter: { card: 'summary_large_image', title: full, description, images: images.map((i) => i.url) },
    robots: index ? undefined : { index: false, follow: true },
  };
}
