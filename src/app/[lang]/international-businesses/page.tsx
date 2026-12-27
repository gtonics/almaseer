import type { Metadata } from 'next';
import { FilmBand, Ledger } from '@/components/blocks';
import { CoverLayers } from '@/components/cover-layers';
import { CtaBand } from '@/components/cta-band';
import { GapDiagram } from '@/components/gap-diagram';
import { LiveField } from '@/components/live/live-field';
import { OilGasFeature } from '@/components/oil-gas-feature';
import { PageHeader } from '@/components/page-header';
import { ButtonLink, Points, Prose, TextLink } from '@/components/ui';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getPage } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/international-businesses'>): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'international-businesses');
  return pageMetadata({ locale: lang, path: '/international-businesses', title: p.seoTitle, description: p.seoDescription, image: p.image });
}

export default async function InternationalBusinesses({ params }: PageProps<'/[lang]/international-businesses'>) {
  const lang = (await params).lang as Locale;
  const [p, solutions] = await Promise.all([getPage(lang, 'international-businesses'), getPage(lang, 'insurance-solutions')]);
  const d = t(lang);
  const to = (path: string) => localePath(lang, path);
  const [problem, gap, services, layers, regulatory, expertise, note, cta] =
    ['problem', 'gap', 'services', 'layers', 'regulatory', 'expertise', 'note', 'cta'].map(p.section);
  const [alone, missing, local] = gap?.items ?? [];

  return (
    <>
      <PageHeader locale={lang} size="tall" crumbs={[{ name: d.nav.international, path: '/international-businesses' }]} heading={p.heading} intro={p.intro} image={p.image}>
        <ButtonLink href={to('/contact')} tone="accent">{d.cta.speak}</ButtonLink>
        <TextLink href={to('/key-facts')} className="text-lg">{d.cta.keyFacts}</TextLink>
      </PageHeader>

      {problem && (
        <section id="problem" className="band bg-offwhite">
          <div className="wrap grid items-center gap-x-14 gap-y-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="text-title">{problem.heading}</h2>
              <Prose text={problem.body} className="mt-7 text-lead text-slate" />
            </div>
            {gap && local && (
              <div className="lg:col-span-7">
                <GapDiagram group={problem.heading} needs={gap.body} global={alone.text} gap={missing.text} local={local.text} without={alone.title} withLocal={local.title} note={gap.heading} />
              </div>
            )}
          </div>
        </section>
      )}

      <OilGasFeature locale={lang} section={p.section('oil-gas')} image="/images/scenes/refinery-dusk.jpg" />

      {services && (
        <section id="services" className="band">
          <div className="wrap"><h2 className="mb-14 max-w-[16ch] text-title lg:mb-20">{services.heading}</h2><Ledger items={services.items} /></div>
        </section>
      )}

      {layers && (
        <section id="layers" className="on-dark relative isolate overflow-clip band bg-midnight text-white">
          <LiveField />
          <div className="wrap">
            <div className="mb-14 grid items-end gap-x-16 gap-y-5 lg:grid-cols-12">
              <h2 className="text-title lg:col-span-6">{layers.heading}</h2><p className="text-lead text-steel lg:col-span-6">{layers.body}</p>
            </div>
            <CoverLayers map={d.map} layers={layers.items} d={d.layers} />
          </div>
        </section>
      )}

      {regulatory && (
        <section id="regulatory" className="band">
          <div className="wrap">
            <h2 className="mb-14 max-w-[16ch] text-title lg:mb-18">{regulatory.heading}</h2>
            <Points items={regulatory.items} columns={3} />
            <TextLink href={to('/corporate-governance#policies')} className="mt-12 inline-block text-lg text-blue">{d.cta.policies}</TextLink>
            <br /><TextLink href={to('/brokers-and-reinsurers')} className="mt-6 inline-block text-lg text-blue">{d.cta.brokers}</TextLink>
          </div>
        </section>
      )}

      {expertise && (
        <FilmBand id="expertise" image={solutions.image} shade="foot" className="flex min-h-[90svh] flex-col justify-end">
          <div className="wrap grid items-end gap-x-14 gap-y-7 pb-16 pt-56 lg:grid-cols-12 lg:pb-22">
            <h2 className="max-w-[14ch] text-title lg:col-span-6">{expertise.heading}</h2>
            <p className="max-w-[54ch] text-lead lg:col-span-6">{expertise.body}</p>
          </div>
        </FilmBand>
      )}

      {note && <section id="note" className="bg-offwhite py-16"><div className="wrap grid gap-x-14 gap-y-3 lg:grid-cols-12"><h2 className="text-2xl lg:col-span-6">{note.heading}</h2><p className="max-w-[60ch] text-slate lg:col-span-6">{note.body}</p></div></section>}
      <CtaBand locale={lang} section={cta} image="/images/scenes/cranes.jpg" label={d.cta.speak} />
    </>
  );
}
