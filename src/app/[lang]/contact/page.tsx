import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { InquiryForm } from '@/components/inquiry-form';
import { OfficeMap } from '@/components/office-map';
import { PageHeader } from '@/components/page-header';
import { TextLink } from '@/components/ui';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getCompany, getPage, getSectors, toSectorOption } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/contact'>): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'contact');
  return pageMetadata({ locale: lang, path: '/contact', title: p.seoTitle, description: p.seoDescription, image: p.image });
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return <div><dt className="text-slate">{label}</dt><dd className="mt-1.5 text-xl font-semibold leading-relaxed">{children}</dd></div>;
}

export default async function Contact({ params }: PageProps<'/[lang]/contact'>) {
  const lang = (await params).lang as Locale;
  const [p, c, sectors] = await Promise.all([getPage(lang, 'contact'), getCompany(lang), getSectors(lang)]);
  const d = t(lang);
  const to = (path: string) => localePath(lang, path);
  return (
    <>
      <PageHeader locale={lang} crumbs={[{ name: d.nav.contact, path: '/contact' }]} heading={p.heading} intro={p.intro} />
      <section className="band bg-offwhite">
        <div className="wrap grid gap-x-14 gap-y-14 lg:grid-cols-12">
          <div className="relative lg:order-2 lg:col-span-7">
            <h2 className="sr-only">{d.form.submit}</h2>
            <InquiryForm d={d.form} readyLabel={d.sector.information} sectors={sectors.map(toSectorOption)} phone={c.phonePrimary} email={c.email} legalHref={to('/legal#inquiries')} />
          </div>
          <div className="lg:col-span-5">
            <h2 className="sr-only">{d.nav.contact}</h2>
            <dl className="space-y-9">
              <Detail label={d.contact.phone}>
                {[c.phonePrimary, c.phoneSecondary].filter(Boolean).map((n, i) => <a key={n} href={`tel:${n.replace(/\s/g, '')}`} className={`block w-fit whitespace-nowrap font-[560] leading-tight tracking-[-0.02em] text-blue hover:text-ink [font-stretch:112%] ${i ? 'mt-2 text-2xl' : 'text-[clamp(1.75rem,1.1rem+2.1vw,2.75rem)]'}`}><bdi dir="ltr">{n}</bdi></a>)}
              </Detail>
              <Detail label={d.contact.email}><a href={`mailto:${c.email}`} className="link-line text-blue">{c.email}</a></Detail>
              <Detail label={d.contact.hours}><span className="block">{c.hoursDays}</span>{c.hoursTime}</Detail>
              <Detail label={d.contact.address}>{c.addressLines.map((l) => <span key={l} className="block">{l}</span>)}</Detail>
            </dl>
            <TextLink href={to('/insurance-solutions#guide')} className="mt-10 inline-block text-lg text-blue">{d.contact.unsure}</TextLink>
          </div>
        </div>
      </section>
      <OfficeMap latitude={c.latitude} longitude={c.longitude} mapsUrl={c.mapsUrl} address={c.addressLines} d={d.contact} />
    </>
  );
}
