import type { Metadata } from 'next';
import { Ledger } from '@/components/blocks';
import { CtaBand } from '@/components/cta-band';
import { DocumentList } from '@/components/document-list';
import { PageHeader } from '@/components/page-header';
import { Prose, SplitSection, TextLink } from '@/components/ui';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getDocuments, getPage, getPeople } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/corporate-governance'>): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'corporate-governance');
  return pageMetadata({ locale: lang, path: '/corporate-governance', title: p.seoTitle, description: p.seoDescription, image: p.image });
}

export default async function Governance({ params }: PageProps<'/[lang]/corporate-governance'>) {
  const lang = (await params).lang as Locale;
  const [p, people, documents, solutions] = await Promise.all([getPage(lang, 'corporate-governance'), getPeople(lang), getDocuments(lang), getPage(lang, 'insurance-solutions')]);
  const d = t(lang);
  const to = (path: string) => localePath(lang, path);
  const [overview, controls, structure, advisory, policies, cta] =
    ['overview', 'controls', 'structure', 'advisory', 'policies', 'cta'].map(p.section);

  return (
    <>
      <PageHeader locale={lang} crumbs={[{ name: d.nav.governance, path: '/corporate-governance' }]} heading={p.heading} intro={p.intro} image={p.image} />

      {overview && (
        <SplitSection large id="overview" heading={overview.heading}>
          <Prose text={overview.body} className="text-lead text-slate" />
          <TextLink href={to('/key-facts')} className="mt-8 inline-block text-lg text-blue">{d.cta.licenceFacts}</TextLink>
        </SplitSection>
      )}

      {controls && (
        <section id="controls" className="band bg-offwhite">
          <div className="wrap"><h2 className="mb-14 max-w-[13ch] text-title lg:mb-20">{controls.heading}</h2><Ledger items={controls.items} />
            <p className="mt-14 flex flex-wrap gap-x-10 gap-y-4 text-lg text-blue lg:mt-18">
              <TextLink href={to('/company-structure')}>{d.cta.structure}</TextLink>
              <TextLink href={to('/corporate-governance/solvency')}>{d.cta.solvency}</TextLink>
              <TextLink href="#policies">{d.cta.policies}</TextLink>
            </p>
          </div>
        </section>
      )}

      {structure && (
        <SplitSection large id="structure" heading={structure.heading}>
          <Prose text={structure.body} className="text-lead text-slate" />
          <TextLink href={to('/corporate-governance/risk-management')} className="mt-8 inline-block text-lg text-blue">{d.cta.corporateRisk}</TextLink>
        </SplitSection>
      )}

      {advisory && (
        <section id="advisory" className="on-dark band bg-blue text-white">
          <div className="wrap">
            <div className="grid items-end gap-x-14 gap-y-5 lg:grid-cols-12">
              <h2 className="max-w-[14ch] text-section lg:col-span-6">{advisory.heading}</h2><p className="max-w-[46ch] text-lead lg:col-span-6">{advisory.body}</p>
            </div>
            <ul className="mt-14 space-y-4 lg:mt-18">
              {people.advisory.map((x) => <li key={x.name} className="text-[clamp(2rem,1rem+4.4vw,5rem)] font-[560] leading-[1.02] tracking-[-0.035em] [font-stretch:112%]">{x.name}</li>)}
            </ul>
            <TextLink href={to('/about#advisory')} className="mt-12 inline-block text-lg">{d.cta.board}</TextLink>
          </div>
        </section>
      )}

      {policies && (
        <SplitSection id="policies" heading={policies.heading} aside={<p className="mt-5 max-w-[38ch] text-slate">{policies.body}</p>}>
          <DocumentList documents={documents.filter((x) => x.category === 'policy')} d={d.documents} />
        </SplitSection>
      )}
      <CtaBand locale={lang} section={cta} image={solutions.image} label={d.cta.contact} />
    </>
  );
}
