import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { Analytics } from './analytics';
import { ContactBar } from './contact-bar';
import { Footer } from './footer';
import { Header } from './header';
import { PageTransition } from './page-transition';
import { JsonLd } from './ui';
import { t } from '@/i18n';
import { defaultLocale, languageOf, localePath, type Locale } from '@/i18n/config';
import { getCompany, getSectors } from '@/lib/content';
import { organizationSchema } from '@/lib/schema-org';
import { siteUrl } from '@/lib/seo';
import '@/app/globals.css';

const archivo = localFont({
  src: '../fonts/archivo.woff2',
  variable: '--font-archivo',
  weight: '100 900',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
  display: 'swap',
});
/** Cairo sets the Arabic and Kurdish pages. Ours has five Kurdish letters added: see src/fonts/CAIRO-LICENSE.txt. */
const cairoArabic = localFont({
  src: '../fonts/cairo-arabic.woff2',
  variable: '--font-cairo-arabic',
  weight: '200 1000',
  declarations: [{ prop: 'unicode-range', value: 'U+0600-06FF, U+200C-200F, U+FB50-FDFF, U+FE70-FEFC' }],
  display: 'swap',
  preload: false,
  // Next.js would add Arial as a stand-in here. Arial has Arabic letters, so it would replace Cairo.
  adjustFontFallback: false,
});
const cairoLatin = localFont({ src: '../fonts/cairo-latin.woff2', variable: '--font-cairo-latin', weight: '200 1000', display: 'swap', preload: false, adjustFontFallback: false });

export const siteMetadata: Metadata = { metadataBase: new URL(siteUrl), applicationName: 'Almaseer Insurance', formatDetection: { telephone: false } };
export const siteViewport: Viewport = { themeColor: '#071a33' };

/** The page frame. Each language has its own root layout around it, so that the page loads with the right direction. */
export async function SiteShell({ lang, children }: { lang: Locale; children: ReactNode }) {
  const [company, sectors, english] = await Promise.all([getCompany(lang), getSectors(lang), getCompany(defaultLocale)]);
  const { tag, dir } = languageOf(lang);
  const d = t(lang);
  const to = (p: string) => localePath(lang, p);
  const whatsapp = company.whatsappEnabled && company.whatsappNumber.replace(/\D/g, '');

  return (
    <html data-scroll-behavior="smooth" lang={tag} dir={dir} className={`${archivo.variable} ${cairoArabic.variable} ${cairoLatin.variable}`}>
      <body>
        <a href="#main" className="absolute start-4 top-0 z-[60] -translate-y-[115%] bg-white px-5 py-3 font-semibold text-blue focus:translate-y-4">{d.skip}</a>
        <Header
          d={{ nav: d.nav, cta: d.cta }}
          locale={lang}
          home={to('/')} contact={to('/contact')} solutions={to('/insurance-solutions')} phone={company.phonePrimary}
          who={[
            { href: to('/iraqi-businesses'), label: d.nav.iraqi },
            { href: to('/international-businesses'), label: d.nav.international },
            { href: to('/brokers-and-reinsurers'), label: d.nav.brokers },
          ]}
          services={[
            { href: to('/services'), label: d.nav.overview },
            { href: to('/services#risk-management'), label: d.nav.riskManagement },
            { href: to('/claims'), label: d.nav.claims },
          ]}
          governance={[
            { href: to('/corporate-governance'), label: d.nav.overview },
            { href: to('/corporate-governance/risk-management'), label: d.nav.corporateRisk },
            { href: to('/corporate-governance/solvency'), label: d.nav.solvency },
          ]}
          faqs={{ href: to('/faqs'), label: d.nav.faqs }}
          company={[
            { href: to('/about'), label: d.nav.about },
            { href: to('/company-structure'), label: d.nav.structure },
            { href: to('/key-facts'), label: d.nav.keyFacts },
          ]}
          sectors={sectors.map((s) => ({ href: to(`/insurance-solutions/${s.slug}`), name: s.name, summary: s.summary, branches: s.branches.map((b) => ({ href: to(`/insurance-solutions/${b.id}`), label: b.name })) }))}
        />
        <main id="main" tabIndex={-1} className="outline-none">
          <PageTransition>{children}</PageTransition>
        </main>
        <Footer locale={lang} />
        {whatsapp && (
          <a href={`https://wa.me/${whatsapp}`} rel="noopener" className="max-md:hidden fixed bottom-5 end-5 z-40 inline-flex min-h-12 items-center bg-leaf px-5 font-semibold text-white shadow-[0_12px_28px_-12px_rgb(7_26_51/0.6)] hover:bg-ink">
            {d.contact.whatsapp}
          </a>
        )}
        <ContactBar label={d.nav.quick} call={d.nav.call} inquire={d.nav.inquire} report={d.claim.report} whatsappLabel={d.contact.whatsapp} phone={company.phonePrimary} whatsapp={whatsapp || ''} contact={to('/contact')} />
        <Analytics d={d.consent} />
        <JsonLd data={organizationSchema(english)} />
      </body>
    </html>
  );
}
