import type { Metadata } from 'next';
import { languages as all, localePath, type Locale } from '@/i18n/config';

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.al-maseer.com').replace(/\/$/, '');
export const absolute = (path: string) => (path === '/' ? siteUrl : `${siteUrl}${path}`);

type Input = { locale: Locale; path: string; title: string; description: string; image?: string | null; index?: boolean };

export function pageMetadata({ locale, path, title, description, image, index = true }: Input): Metadata {
  const url = absolute(localePath(locale, path));
  const languages =
    // Only the homepage exists in more than one language. Search engines know Kurdish as "ku".
    path === '/' ? { ...Object.fromEntries(all.map((l) => [l.locale, absolute(localePath(l.locale))])), 'x-default': absolute('/') } : undefined;
  // Search results cut titles at around 60 characters, so longer ones get the shorter name.
  const brand = title.length > 42 ? 'Almaseer' : 'Almaseer Insurance';
  const full = locale !== 'en' || title.includes('Almaseer') ? title : `${title} | ${brand}`;
  const images = [image ? { url: image, alt: '' } : { url: '/og.jpg', width: 1200, height: 630, alt: 'Almaseer Insurance' }];
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: url, languages },
    openGraph: { type: 'website', siteName: 'Almaseer Insurance', title: full, description, url, locale, images },
    twitter: { card: 'summary_large_image', title: full, description, images: images.map((i) => i.url) },
    robots: index ? undefined : { index: false, follow: true },
  };
}
