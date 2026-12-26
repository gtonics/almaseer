import type { Metadata } from 'next';
import { FilmBand, Ledger } from '@/components/blocks';
import { ClaimForm } from '@/components/claim-form';
import { PageHeader } from '@/components/page-header';
import { ButtonLink, Prose } from '@/components/ui';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getCompany, getPage, getSectors } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/claims'>): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'claims');
  return pageMetadata({ locale: lang, path: '/claims', title: p.seoTitle, description: p.seoDescription, image: p.image });
}

export default async function Claims({ params }: PageProps<'/[lang]/claims'>) {
  const lang = (await params).lang as Locale;
  const [p, c, sectors] = await Promise.all([getPage(lang, 'claims'), getCompany(lang), getSectors(lang)]);
  const d = t(lang);
  const [local, cover, complex, prepare, report] = ['local', 'cover', 'complex', 'prepare', 'report'].map(p.section);
  const tel = `tel:${c.phonePrimary.replace(/\s/g, '')}`;
  return (
    <>
      <PageHeader locale={lang} crumbs={[{ name: d.nav.claims, path: '/claims' }]} heading={p.heading} intro={p.intro} image={p.image}>
        <ButtonLink href="#report" tone="accent">{d.claim.report}</ButtonLink>
        <a href={tel} className="link-line text-xl font-semibold"><bdi dir="ltr">{c.phonePrimary}</bdi></a>
      </PageHeader>
      {/* People come here after a loss, so the report comes first, with what to have at hand beside it. */}
      {report && (
        <section id="report" className="band scroll-mt-16 bg-offwhite">
          <div className="wrap grid gap-x-14 gap-y-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="text-title">{report.heading}</h2>
              <Prose text={report.body} className="mt-6 max-w-[44ch] text-lead text-slate [&>p:first-child]:font-semibold [&>p:first-child]:text-ink" />
              {prepare && (
                <div id="prepare" className="mt-12 max-w-[30rem]">
                  <h3 className="text-2xl">{prepare.heading}</h3>
                  <dl className="mt-5 space-y-4">
                    {prepare.items.map((i) => <div key={i.title}><dt className="font-semibold">{i.title}</dt><dd className="text-slate">{i.text}</dd></div>)}
                  </dl>
                  <p className="mt-6 text-slate">{prepare.body}</p>
                </div>
              )}
              <a href={tel} className="link-line mt-10 inline-block text-2xl font-semibold text-blue"><bdi dir="ltr">{c.phonePrimary}</bdi></a>
              <p className="mt-3 text-slate">{c.hoursDays}, {c.hoursTime}</p>
            </div>
            <div className="relative lg:col-span-7">
              <ClaimForm d={d.claim} optional={d.form.optional} choose={d.form.choose} privacyLink={d.form.privacyLink} phone={c.phonePrimary} email={c.email} legalHref={localePath(lang, '/legal#inquiries')} />
            </div>
          </div>
        </section>
      )}
      {local && (
        <section id="local" className="band">
          <div className="wrap">
            <div className="mb-14 grid items-end gap-x-14 gap-y-5 lg:mb-20 lg:grid-cols-12"><h2 className="text-title lg:col-span-6">{local.heading}</h2><p className="text-lead text-slate lg:col-span-6">{local.body}</p></div>
            <Ledger items={local.items} />
          </div>
        </section>
      )}
      {cover && (
        <section id="cover" className="band scroll-mt-16 bg-offwhite">
          <div className="wrap">
            <div className="mb-14 grid gap-x-14 gap-y-6 lg:mb-20 lg:grid-cols-12"><h2 className="max-w-[14ch] text-title lg:col-span-6">{cover.heading}</h2><p className="max-w-[52ch] text-lead text-slate lg:col-span-6">{cover.body}</p></div>
            <Ledger items={cover.items} />
          </div>
        </section>
      )}
      {complex && (
        <FilmBand id="complex" image={sectors.find((s) => s.slug === 'construction')?.image} shade="foot" className="flex min-h-[92svh] flex-col justify-end">
          <div className="wrap grid items-end gap-x-14 gap-y-7 pb-16 pt-56 lg:grid-cols-12 lg:pb-22">
            <h2 className="max-w-[12ch] text-title lg:col-span-6">{complex.heading}</h2>
            <Prose text={complex.body} className="max-w-[56ch] text-lead lg:col-span-6" />
          </div>
        </FilmBand>
      )}
    </>
  );
}
