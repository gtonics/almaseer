import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { FilmBand, Ledger } from '@/components/blocks';
import { BranchDoors } from '@/components/branch-doors';
import { ClaimsSection } from '@/components/claims-section';
import { DocumentList } from '@/components/document-list';
import { FaqList } from '@/components/faq-list';
import { InquiryForm } from '@/components/inquiry-form';
import { KeyFactsIndex } from '@/components/key-facts-index';
import { PageHeader } from '@/components/page-header';
import { SectionNav } from '@/components/section-nav';
import { SectorIndex } from '@/components/sector-index';
import { ButtonLink, JsonLd, Points, SplitSection, TextLink } from '@/components/ui';
import { t } from '@/i18n';
import { localePath, locales, type Locale } from '@/i18n/config';
import { getCompany, getDocuments, getSector, getSectors, getSectorSlugs, toSectorOption } from '@/lib/content';
import { faqSchema, sectorSchema } from '@/lib/schema-org';
import { filmFor } from '@/lib/scenes';
import { pageMetadata } from '@/lib/seo';

type Props = PageProps<'/[lang]/insurance-solutions/[slug]'>;

/** A second film behind the risks, so that no page shows its opening film twice. Sectors without a true match get none. */
const bands: Record<string, string> = {
  'oil-and-gas': '/images/scenes/refinery-dusk.jpg',
  'renewable-energy': '/images/scenes/cranes.jpg',
  construction: '/images/sectors/liability/image.jpg',
  liability: '/images/scenes/cranes.jpg',
  transportation: '/images/pages/insurance-solutions/image.jpg',
  'commercial-property': '/images/pages/iraqi-businesses/image.jpg',
  'personal-accident-travel': '/images/pages/iraqi-businesses/image.jpg',
};

export const dynamicParams = false;
export async function generateStaticParams() {
  const all = await Promise.all(locales.map(async (lang) => (await getSectorSlugs(lang)).map((slug) => ({ lang, slug }))));
  return all.flat();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const s = await getSector(lang as Locale, slug);
  if (!s) return {};
  return pageMetadata({ locale: lang as Locale, path: `/insurance-solutions/${slug}`, title: s.seoTitle, description: s.seoDescription, image: s.image });
}

export default async function SectorPage({ params }: Props) {
  const { lang: rawLang, slug } = await params;
  const lang = rawLang as Locale;
  const s = await getSector(lang, slug);
  if (!s) notFound();
  const [all, documents, company] = await Promise.all([getSectors(lang), getDocuments(lang), getCompany(lang)]);
  const d = t(lang);
  const to = (p: string) => localePath(lang, p);
  const mine = documents.filter((x) => s.documents.includes(x.slug));
  const inKeyFacts = (x: { category: string }) => s.keyFacts.length > 0 && x.category === 'key-facts';
  const factDocs = mine.filter(inKeyFacts);
  const docs = mine.filter((x) => !inKeyFacts(x));
  const related = s.related.map((r) => all.find((x) => x.slug === r)).filter((x) => x !== undefined).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

  // Energy leads on to Oil & Gas and Renewable Energy, which explain the cover itself.
  const split = s.branches.length > 0;
  const parent = all.find((x) => x.slug === s.parent);

  // Every page keeps this order. A page without something to say under a heading leaves that section out.
  const contents = [
    { id: 'covers', label: d.sector.covers },
    ...(split ? [] : [{ id: 'who', label: d.sector.who }, { id: 'risks', label: d.sector.risks }, { id: 'considerations', label: d.sector.considerations }]),
    ...(s.limits.show ? [{ id: 'limits', label: d.sector.limits }] : []),
    { id: 'claims', label: d.sector.claims },
    ...(s.keyFacts.length ? [{ id: 'key-facts', label: d.keyFacts.heading }] : []),
    ...(split ? [] : [{ id: 'questions', label: d.sector.faqs }]),
    { id: 'inquiry', label: d.sector.inquiry },
  ];

  return (
    <>
      <PageHeader locale={lang} size="tall" heading={s.headline} intro={s.summary} image={s.image} position={s.imagePosition}
        crumbs={[{ name: d.nav.solutions, path: '/insurance-solutions' }, ...(parent ? [{ name: parent.name, path: `/insurance-solutions/${parent.slug}` }] : []), { name: s.name, path: `/insurance-solutions/${slug}` }]}>
        <ButtonLink href="#inquiry" tone="accent">{d.cta.discuss}</ButtonLink>
        {s.branches.map((b) => <TextLink key={b.id} href={to(`/insurance-solutions/${b.id}`)} className="text-lg">{b.name}</TextLink>)}
      </PageHeader>

      <SectionNav label={d.sector.onThisPage} items={contents} />

      <section className="pt-[clamp(4.5rem,3rem+6vw,8.5rem)]">
        <p className="wrap"><span className="block max-w-[44ch] text-[clamp(1.5rem,1.1rem+1.7vw,2.625rem)] font-medium leading-[1.24] tracking-[-0.015em]">{s.intro}</span></p>
      </section>

      <section id="covers" className={split ? 'pt-[clamp(4.5rem,3rem+6vw,8.5rem)]' : 'band'}>
        <div className="wrap">
          <h2 className="mb-12 text-section text-slate lg:mb-16">{d.sector.covers}</h2>
          {!split && <Ledger items={s.covers} fold />}
        </div>
        {split && <BranchDoors branches={s.branches} action={d.cta.seeCover} href={(id) => to(`/insurance-solutions/${id}`)} />}
      </section>

      {!split && (
        <>
      <section id="who" className="band bg-offwhite">
        <div className="wrap grid gap-x-14 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-5"><h2 className="text-title">{d.sector.who}</h2><p className="mt-6 max-w-[42ch] text-lead text-slate">{s.audienceLead}</p></div>
          <ul className="space-y-3.5 lg:col-span-7">
            {s.audiences.map((a) => <li key={a} className="text-xl font-semibold leading-snug [font-stretch:108%] lg:text-[1.75rem]">{a}</li>)}
          </ul>
        </div>
        {s.notes.length > 0 && <div className="wrap mt-16 lg:mt-20"><Points items={s.notes} columns={s.notes.length > 2 ? 3 : 2} /></div>}
      </section>

      <FilmBand id="risks" image={bands[slug]} className="band">
        <div className="wrap">
          <h2 className="mb-14 text-title lg:mb-20">{d.sector.risks}</h2>
          <ul className="grid gap-x-14 gap-y-8 sm:grid-cols-2 lg:gap-y-12">
            {s.risks.map((r) => <li key={r} className="max-w-[26ch] text-balance text-[clamp(1.375rem,1.1rem+1.1vw,2.125rem)] font-semibold leading-[1.18] tracking-[-0.012em] [font-stretch:110%]">{r}</li>)}
          </ul>
        </div>
      </FilmBand>
      <section id="considerations" className="band">
        <div className="wrap">
          <h2 className="mb-14 text-title">{d.sector.considerations}</h2>
          <Points items={[...s.considerations, ...s.support]} />
        </div>
      </section>
        </>
      )}

      {s.limits.show && (
        <section id="limits" className="on-dark band bg-blue text-white">
          <div className="wrap">
            <div className="mb-14 grid items-end gap-x-14 gap-y-5 lg:mb-18 lg:grid-cols-12"><h2 className="text-title lg:col-span-6">{d.sector.limits}</h2><p className="max-w-[56ch] lg:col-span-6">{d.sector.limitsNote}</p></div>
            <dl className="grid gap-x-14 gap-y-11 sm:grid-cols-2">
              {s.limits.rows.map((r) => (
                <div key={r.label} className="flex flex-col-reverse justify-end"><dt className="mt-2.5 text-lead">{r.label}</dt><dd className="max-w-[22ch] text-balance text-[clamp(1.625rem,1.2rem+1.7vw,2.875rem)] font-[560] leading-[1.08] tracking-[-0.022em] [font-stretch:112%]">{r.value}</dd></div>
              ))}
            </dl>
          </div>
        </section>
      )}

      <ClaimsSection locale={lang} claims={s.claims} />

      {s.keyFacts.length > 0 && <KeyFactsIndex locale={lang} sector={[slug, ...s.branches.map((b) => b.id)]} only={s.keyFacts} documents={factDocs} />}

      {!split && <SplitSection id="questions" heading={d.sector.faqs}><FaqList faqs={s.faqs} /></SplitSection>}

      <section id="inquiry" className="band scroll-mt-16 bg-offwhite">
        <div className="wrap grid gap-x-14 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-title">{d.sector.inquiryHeading}</h2>
            <h3 id="information" className="mt-10 text-2xl">{d.sector.information}</h3>
            <p className="mt-3 max-w-[44ch] text-slate">{d.sector.informationIntro}</p>
            <ul className="mt-6 space-y-3">
              {s.information.map((i) => (
                <li key={i} className="flex max-w-[48ch] gap-4">
                  <svg aria-hidden="true" viewBox="0 0 16 12" className="mt-2 h-3 w-4 shrink-0 text-leaf"><path d="m1 6 5 5L15 1" fill="none" stroke="currentColor" strokeWidth="2.25" /></svg>{i}
                </li>
              ))}
            </ul>
            {docs.length > 0 && <div id="documents" className="mt-10 scroll-mt-28"><h3 className="mb-4 text-2xl">{d.sector.documents}</h3><DocumentList documents={docs} d={d.documents} /></div>}
            <a href={`tel:${company.phonePrimary.replace(/\s/g, '')}`} className="link-line mt-10 inline-block text-2xl font-semibold text-blue"><bdi dir="ltr">{company.phonePrimary}</bdi></a>
            <p className="mt-3 text-slate">{company.hoursDays}, {company.hoursTime}</p>
          </div>
          <div className="relative lg:col-span-7">
            <InquiryForm d={d.form} readyLabel={d.sector.information} sectors={[toSectorOption(s)]} fixedSector={slug} phone={company.phonePrimary} email={company.email} legalHref={to('/legal#inquiries')} />
          </div>
        </div>
      </section>

      <SectorIndex id="related" heading={d.sector.related}
        sectors={related.map((r) => ({ href: to(`/insurance-solutions/${r.slug}`), name: r.name, summary: r.summary, image: r.image, position: r.imagePosition, film: filmFor(r.image) }))} />

      <JsonLd data={sectorSchema(s, lang)} />
      {!split && <JsonLd data={faqSchema(s.faqs)} />}
    </>
  );
}
