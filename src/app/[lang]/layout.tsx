import { notFound } from 'next/navigation';
import { SiteShell, siteMetadata, siteViewport } from '@/components/site-shell';
import { isLocale, locales } from '@/i18n/config';

export const metadata = siteMetadata;
export const viewport = siteViewport;
export const dynamicParams = false;
export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export default async function Layout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <SiteShell lang={lang}>{children}</SiteShell>;
}
