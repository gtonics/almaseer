import type { Metadata } from 'next';
import { FactGrid, Ledger, Staircase } from '@/components/blocks';
import { DocumentList } from '@/components/document-list';
import { InquiryForm } from '@/components/inquiry-form';
import { LiveField } from '@/components/live/live-field';
import { PageHeader } from '@/components/page-header';
import { ButtonLink, Points, SplitSection, TextLink } from '@/components/ui';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getCompany, getDocuments, getFacts, getPage, getSectors, toSectorOption } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

const path = '/brokers-and-reinsurers';

export async function generateMetadata({ params }: PageProps<'/[lang]/brokers-and-reinsurers'>): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'brokers-and-reinsurers');
  return pageMetadata({ locale: lang, path, title: p.seoTitle, description: p.seoDescription, image: p.image });
}

/** Everything a broker or reinsurer checks before working with an insurer. Company facts, policies and quotation stages come from their own pages. */
export default async function Brokers({ params }: PageProps<'/[lang]/brokers-and-reinsurers'>) {
  const lang = (await params).lang as Locale;
  const [p, c, facts, documents, sectors, keyFacts] = await Promise.all([getPage(lang, 'brokers-and-reinsurers'), getCompany(lang), getFacts(lang), getDocuments(lang), getSectors(lang), getPage(lang, 'key-facts')]);
  const d = t(lang);
  const to = (x: string) => localePath(lang, x);
  const [glance, ways, submission, policies, contact] = ['facts', 'ways', 'submission', 'documents', 'contact'].map(p.section);
  const quotations = keyFacts.section('quotations');
  return (
    <>
      <PageHeader locale={lang} crumbs={[{ name: d.nav.brokers, path }]} heading={p.heading} intro={p.intro} image={p.image}>
        <ButtonLink href="#contact" tone="accent">{d.cta.submission}</ButtonLink>
        <a href={`mailto:${c.email}`} className="link-line text-lg font-semibold">{c.email}</a>
      </PageHeader>

      {glance && (
        <section id="facts" className="band">
          <div className="wrap">
            <h2 className="mb-12 text-section text-slate lg:mb-16">{glance.heading}</h2>
            <FactGrid items={facts.rows.map((r) => ({ title: r.label, text: r.value }))} />
            <TextLink href={to('/corporate-governance')} className="mt-14 inline-block text-lg text-blue">{d.cta.governance}</TextLink>
          </div>
        </section>
      )}

      {ways && (
        <section id="ways" className="on-dark band relative isolate overflow-clip bg-midnight text-white">
          <LiveField />
          <div className="wrap"><h2 className="mb-14 max-w-[14ch] text-title lg:mb-20">{ways.heading}</h2><Ledger items={ways.items} dark /></div>
        </section>
      )}

      {submission && (
        <section id="submission" className="band">
          <div className="wrap">
            <div className="mb-14 grid items-end gap-x-14 gap-y-5 lg:mb-18 lg:grid-cols-12"><h2 className="max-w-[13ch] text-title lg:col-span-6">{submission.heading}</h2><p className="max-w-[46ch] text-lead text-slate lg:col-span-6">{submission.body}</p></div>
            <Points items={submission.items} columns={3} />
          </div>
        </section>
      )}

      {quotations && (
        <section id="quotations" className="on-dark band bg-midnight text-white"><div className="wrap"><h2 className="mb-14 max-w-[14ch] text-title lg:-mb-16">{quotations.heading}</h2><Staircase items={quotations.items} /></div></section>
      )}

      {policies && (
        <SplitSection id="documents" heading={policies.heading} aside={<p className="mt-5 max-w-[38ch] text-slate">{policies.body}</p>}>
          <DocumentList documents={documents.filter((x) => x.category === 'policy')} d={d.documents} />
        </SplitSection>
      )}

      {contact && (
        <section id="contact" className="band scroll-mt-16 bg-offwhite">
          <div className="wrap grid gap-x-14 gap-y-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="text-title">{contact.heading}</h2>
              <p className="mt-6 max-w-[42ch] text-lead text-slate">{contact.body}</p>
              <a href={`mailto:${c.email}`} className="link-line mt-10 inline-block text-2xl font-semibold text-blue">{c.email}</a><br />
              <a href={`tel:${c.phonePrimary.replace(/\s/g, '')}`} className="link-line mt-5 inline-block text-2xl font-semibold text-blue"><bdi dir="ltr">{c.phonePrimary}</bdi></a>
              <p className="mt-3 text-slate">{c.hoursDays}, {c.hoursTime}</p>
            </div>
            <div className="relative lg:col-span-7">
              <InquiryForm d={d.form} readyLabel={d.sector.information} sectors={sectors.map(toSectorOption)} phone={c.phonePrimary} email={c.email} legalHref={to('/legal#inquiries')} />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
