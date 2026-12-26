import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { notFound } from 'next/navigation';
import { Analytics } from '@/components/analytics';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { PageTransition } from '@/components/page-transition';
import { JsonLd } from '@/components/ui';
import { t } from '@/i18n';
import { direction, isLocale, localePath, locales } from '@/i18n/config';
import { getCompany, getSectors } from '@/lib/content';
import { organizationSchema } from '@/lib/schema-org';
import { siteUrl } from '@/lib/seo';
import '../globals.css';

const archivo = localFont({
  src: '../../fonts/archivo.woff2',
  variable: '--font-archivo',
  weight: '100 900',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
  display: 'swap',
});

export const metadata: Metadata = { metadataBase: new URL(siteUrl), applicationName: 'Al Maseer Insurance', formatDetection: { telephone: false } };
export const viewport: Viewport = { themeColor: '#071a33' };
export const dynamicParams = false;
export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export default async function Layout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [company, sectors] = await Promise.all([getCompany(lang), getSectors(lang)]);
  const d = t(lang);
  const to = (p: string) => localePath(lang, p);
  const whatsapp = company.whatsappEnabled && company.whatsappNumber.replace(/\D/g, '');

  return (
    <html data-scroll-behavior="smooth" lang={lang} dir={direction(lang)} className={archivo.variable}>
      <body>
        <a href="#main" className="absolute start-4 top-0 z-[60] -translate-y-full bg-white px-5 py-3 font-semibold text-blue focus:translate-y-4">{d.skip}</a>
        <Header
          d={{ nav: d.nav, cta: d.cta }}
          home={to('/')} contact={to('/contact')} solutions={to('/insurance-solutions')} phone={company.phonePrimary}
          before={[{ href: to('/'), label: d.nav.home }, { href: to('/about'), label: d.nav.about }]}
          after={[
            { href: to('/services'), label: d.nav.services },
            { href: to('/iraqi-businesses'), label: d.nav.iraqi },
            { href: to('/international-businesses'), label: d.nav.international },
            { href: to('/corporate-governance'), label: d.nav.governanceShort },
            { href: to('/key-facts'), label: d.nav.keyFacts },
          ]}
          secondary={[{ href: to('/claims'), label: d.nav.claims }, { href: to('/faqs'), label: d.nav.faqs }]}
          sectors={sectors.map((s) => ({ href: to(`/insurance-solutions/${s.slug}`), name: s.name, summary: s.summary, branches: s.branches.map((b) => ({ href: to(`/insurance-solutions/${s.slug}#${b.id}`), label: b.name })) }))}
        />
        <main id="main" tabIndex={-1} className="outline-none">
          <PageTransition>{children}</PageTransition>
        </main>
        <Footer locale={lang} />
        {whatsapp && (
          <a href={`https://wa.me/${whatsapp}`} rel="noopener" className="fixed bottom-5 end-5 z-40 inline-flex min-h-12 items-center bg-leaf px-5 font-semibold text-white shadow-[0_12px_28px_-12px_rgb(7_26_51/0.6)] hover:bg-ink">
            {d.contact.whatsapp}
          </a>
        )}
        <Analytics d={d.consent} />
        <JsonLd data={organizationSchema(company)} />
      </body>
    </html>
  );
}
