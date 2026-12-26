import type { Metadata } from 'next';
import { Ledger } from '@/components/blocks';
import { CtaBand } from '@/components/cta-band';
import { DocumentList } from '@/components/document-list';
import { LiveField } from '@/components/live/live-field';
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
  const [overview, controls, structure, solvency, advisory, policies, cta] =
    ['overview', 'controls', 'structure', 'solvency', 'advisory', 'policies', 'cta'].map(p.section);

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
          <div className="wrap"><h2 className="mb-14 max-w-[13ch] text-title lg:mb-20">{controls.heading}</h2><Ledger items={controls.items} /></div>
        </section>
      )}

      {structure && (
        <section id="structure" className="on-dark relative isolate overflow-clip band bg-midnight text-white">
          <LiveField />
          <div className="wrap">
            <div className="grid items-end gap-x-14 gap-y-5 lg:grid-cols-12">
              <h2 className="text-title lg:col-span-6">{structure.heading}</h2><p className="text-lead text-steel lg:col-span-6">{structure.body}</p>
            </div>
            {/* Three lines, one behind another. */}
            <ol className="mt-14 space-y-1.5 lg:mt-18">
              {structure.items.map((i, n) => (
                <li key={i.title} style={{ '--in': `${n * 12}%` } as React.CSSProperties} className={`grid items-end gap-x-14 gap-y-2 p-6 lg:ms-[var(--in)] lg:min-h-36 lg:grid-cols-2 lg:p-8 ${['bg-blue', 'bg-blue-deep', 'bg-navy'][n]}`}>
                  <h3 className="text-2xl lg:text-3xl">{i.title}</h3><p className="text-lead text-white/90">{i.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {solvency && <SplitSection large id="solvency" heading={solvency.heading}><Prose text={solvency.body} className="text-lead text-slate" /></SplitSection>}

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
