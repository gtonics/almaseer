import type { Metadata } from 'next';
import { InquiryForm } from '@/components/inquiry-form';
import { OfficeMap } from '@/components/office-map';
import { OfficeStatus } from '@/components/office-status';
import { PageHeader } from '@/components/page-header';
import { ButtonLink, TextLink } from '@/components/ui';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getCompany, getPage, getSectors, toSectorOption } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/contact'>): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'contact');
  return pageMetadata({ locale: lang, path: '/contact', title: p.seoTitle, description: p.seoDescription, image: p.image });
}

export default async function Contact({ params }: PageProps<'/[lang]/contact'>) {
  const lang = (await params).lang as Locale;
  const [p, c, sectors] = await Promise.all([getPage(lang, 'contact'), getCompany(lang), getSectors(lang)]);
  const d = t(lang);
  const to = (path: string) => localePath(lang, path);
  const [write, routes] = ['write', 'routes'].map(p.section);
  // In the order of the entries in the CMS.
  const paths = ['/claims#report', '/key-facts', '/insurance-solutions#guide'];
  const call = (n: string) => `tel:${n.replace(/\s/g, '')}`;
  return (
    <>
      <PageHeader locale={lang} size="tall" crumbs={[{ name: d.nav.contact, path: '/contact' }]} heading={p.heading} intro={p.intro} image={p.image} position="50% 40%">
        <ButtonLink href="#write" tone="accent">{d.contact.write}</ButtonLink>
        <TextLink href="#office" className="text-lg">{d.contact.visit}</TextLink>
      </PageHeader>

      <section aria-label={d.contact.details} className="on-dark bg-blue text-white">
        <div className="wrap grid gap-x-14 gap-y-12 py-14 lg:grid-cols-12 lg:py-18">
          <dl className="lg:col-span-7">
            <dt className="text-lead">{d.contact.phone}</dt>
            <dd className="mt-3">
              {[c.phonePrimary, c.phoneSecondary].filter(Boolean).map((n, i) => (
                <a key={n} href={call(n)} className={`block w-fit whitespace-nowrap font-[560] tracking-[-0.03em] [font-stretch:112%] hover:text-lime ${i ? 'mt-3 text-[clamp(1.375rem,1rem+1.4vw,2.25rem)] leading-tight' : 'text-[clamp(1.75rem,0.9rem+4.4vw,4.5rem)] leading-none'}`}><bdi dir="ltr">{n}</bdi></a>
              ))}
            </dd>
          </dl>
          <dl className="space-y-9 lg:col-span-5">
            <div>
              <dt className="text-lead">{d.contact.email}</dt>
              <dd className="mt-1.5 text-section font-[560] tracking-[-0.022em]"><a href={`mailto:${c.email}`} className="link-line">{c.email}</a></dd>
            </div>
            <div>
              <dt className="text-lead">{d.contact.hours}</dt>
              <dd className="mt-1.5">
                <span className="block text-xl font-semibold leading-snug">{c.hoursDays}, {c.hoursTime}</span>
                <OfficeStatus opensAt={c.opensAt} closesAt={c.closesAt} closedDay={c.closedDay} locale={lang} d={d.contact} />
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section id="write" className="band bg-offwhite">
        <div className="wrap grid gap-x-14 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <h2 className="max-w-[12ch] text-title">{write?.heading}</h2>
              <p className="mt-6 max-w-[42ch] text-lead text-slate">{write?.body}</p>
              {routes && (
                <div className="mt-12 lg:mt-16">
                  <h3 className="text-xl">{routes.heading}</h3>
                  <ul className="mt-6 space-y-5">
                    {routes.items.map((r, i) => (
                      <li key={r.title}>
                        <TextLink href={to(paths[i] ?? '/insurance-solutions')} className="text-lg text-blue">{r.title}</TextLink>
                        <p className="mt-1 text-slate">{r.text}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
          <div className="relative lg:col-span-7">
            <InquiryForm d={d.form} readyLabel={d.sector.information} sectors={sectors.map(toSectorOption)} phone={c.phonePrimary} email={c.email} legalHref={to('/legal#inquiries')} />
          </div>
        </div>
      </section>

      <OfficeMap latitude={c.latitude} longitude={c.longitude} mapsUrl={c.mapsUrl} address={c.addressLines} d={d.contact} />
    </>
  );
}
