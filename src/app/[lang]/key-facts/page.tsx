import type { Metadata } from 'next';
import { FactGrid, Staircase } from '@/components/blocks';
import { CtaBand } from '@/components/cta-band';
import { DocumentList } from '@/components/document-list';
import { KeyFactsIndex } from '@/components/key-facts-index';
import { PageHeader } from '@/components/page-header';
import { Points, SplitSection, TextLink } from '@/components/ui';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getCompany, getDocuments, getFacts, getMarket, getPage } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/key-facts'>): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'key-facts');
  return pageMetadata({ locale: lang, path: '/key-facts', title: p.seoTitle, description: p.seoDescription, image: p.image });
}

export default async function KeyFacts({ params }: PageProps<'/[lang]/key-facts'>) {
  const lang = (await params).lang as Locale;
  const [p, facts, documents, market, company, claims] = await Promise.all([getPage(lang, 'key-facts'), getFacts(lang), getDocuments(lang), getMarket(lang), getCompany(lang), getPage(lang, 'claims')]);
  const d = t(lang);
  const to = (path: string) => localePath(lang, path);
  const [regulatory, docs, quotations, glossary, cta] =
    ['regulatory', 'documents', 'quotations', 'glossary', 'cta'].map(p.section);
  const list = documents.filter((x) => x.category === 'key-facts');
  // The licence leads at full size, so its row is left out of the grid. The rest of that row sits under the number.
  const licence = facts.rows.find((r) => r.value.startsWith(company.licenceNumber));
  const rows = [...facts.rows.filter((r) => r !== licence).map((r) => ({ title: r.label, text: r.value })), ...(market.show ? [{ title: d.market.fact, text: `${market.share}%`, note: market.source }] : [])];

  return (
    <>
      <PageHeader locale={lang} crumbs={[{ name: d.nav.keyFacts, path: '/key-facts' }]} heading={p.heading} intro={p.intro} image={p.image} />

      <KeyFactsIndex locale={lang} />

      {regulatory && (
        <section id="regulatory" className="band">
          <div className="wrap">
            <h2 className="text-section text-slate">{regulatory.heading}</h2>
            {licence && (
              <div className="mt-10">
                <p className="text-lead">{licence.label}</p>
                <p className="-ms-[0.04em] mt-3 text-[min(20.5vw,20rem)] font-[560] leading-[0.82] tracking-[-0.055em] tabular-nums [font-stretch:112%]">{company.licenceNumber}</p>
                <p className="mt-8 text-lead first-letter:uppercase">{licence.value.slice(company.licenceNumber.length).replace(/^[,\s]+/, '')}</p>
                <TextLink href={to('/contact')} className="mt-5 inline-block text-lg text-blue">{d.cta.licence}</TextLink>
              </div>
            )}
            <div className="mt-20"><FactGrid items={rows} /></div>
            <TextLink href={to('/corporate-governance')} className="mt-14 inline-block text-lg text-blue">{d.cta.governance}</TextLink>
          </div>
        </section>
      )}

      {docs && (
        <SplitSection id="documents" heading={docs.heading} className="bg-offwhite" aside={<><p className="mt-5 max-w-[38ch] text-slate">{docs.body}</p><TextLink href={to('/corporate-governance#policies')} className="mt-6 inline-block text-blue">{d.cta.policies}</TextLink></>}>
          <DocumentList documents={list} d={d.documents} />
        </SplitSection>
      )}

      {quotations && (
        <section id="quotations" className="on-dark band bg-midnight text-white"><div className="wrap"><h2 className="mb-14 max-w-[14ch] text-title lg:-mb-16">{quotations.heading}</h2><Staircase items={quotations.items} /></div></section>
      )}

      {glossary && (
        <section id="glossary" className="band">
          <div className="wrap">
            <div className="mb-14 flex flex-wrap items-end justify-between gap-x-14 gap-y-5"><h2 className="text-section">{glossary.heading}</h2><TextLink href={to('/faqs')} className="text-lg text-blue">{d.cta.faqs}</TextLink></div>
            <Points items={glossary.items} />
          </div>
        </section>
      )}
      <CtaBand locale={lang} section={cta} image={claims.image} label={d.cta.contact} />
    </>
  );
}
