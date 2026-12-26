import type { Metadata } from 'next';
import { Ledger } from '@/components/blocks';
import { CtaBand } from '@/components/cta-band';
import { OilGasFeature } from '@/components/oil-gas-feature';
import { PageHeader } from '@/components/page-header';
import { RiskSection } from '@/components/risk-section';
import { SectorIndex } from '@/components/sector-index';
import { ButtonLink, Photo, Prose, SplitSection, TextLink } from '@/components/ui';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getPage, getSectors } from '@/lib/content';
import { filmFor } from '@/lib/scenes';
import { pageMetadata } from '@/lib/seo';

/** Sectors where local companies most often need cover, in order. Energy always comes first. */
const featured = ['energy', 'construction', 'liability', 'transportation', 'commercial-property', 'private-medical'];

export async function generateMetadata({ params }: PageProps<'/[lang]/iraqi-businesses'>): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'iraqi-businesses');
  return pageMetadata({ locale: lang, path: '/iraqi-businesses', title: p.seoTitle, description: p.seoDescription, image: p.image });
}

export default async function IraqiBusinesses({ params }: PageProps<'/[lang]/iraqi-businesses'>) {
  const lang = (await params).lang as Locale;
  const [p, services, sectors] = await Promise.all([getPage(lang, 'iraqi-businesses'), getPage(lang, 'services'), getSectors(lang)]);
  const risk = services.section('risk-management');
  const d = t(lang);
  const to = (path: string) => localePath(lang, path);
  const [contract, environment, risks, help, cta] = ['contract', 'environment', 'risks', 'help', 'cta'].map(p.section);
  const chosen = featured.map((slug) => sectors.find((s) => s.slug === slug)).filter((s) => s !== undefined);
  const image = (slug: string) => sectors.find((s) => s.slug === slug)?.image;

  return (
    <>
      <PageHeader locale={lang} size="tall" crumbs={[{ name: d.nav.iraqi, path: '/iraqi-businesses' }]} heading={p.heading} intro={p.intro} image={p.image}>
        <ButtonLink href={to('/contact')} tone="accent">{d.cta.consultation}</ButtonLink>
      </PageHeader>

      {contract && (
        <SplitSection large id="contract" className="bg-offwhite" heading={contract.heading}>
          <Prose text={contract.body} className="text-lead text-slate" />
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4 text-lg">
            <TextLink href={to('/contact')} className="text-blue">{d.cta.askContract}</TextLink>
          </div>
        </SplitSection>
      )}

      {risk && <RiskSection section={risk} d={d.risk} />}

      {risks && (
        <SectorIndex id="risks" heading={risks.heading}
          sectors={chosen.map((s) => ({ href: to(`/insurance-solutions/${s.slug}`), name: s.name, summary: s.summary, image: s.image, position: s.imagePosition, film: filmFor(s.image) }))} />
      )}

      <OilGasFeature locale={lang} />

      {environment && (
        <section id="environment" className="band bg-offwhite">
          <div className="wrap">
            <div className="mb-14 grid items-end gap-x-14 gap-y-5 lg:mb-20 lg:grid-cols-12">
              <h2 className="max-w-[12ch] text-title lg:col-span-6">{environment.heading}</h2>
              <p className="max-w-[52ch] text-lead text-slate lg:col-span-6">{environment.body}</p>
            </div>
            <Ledger items={environment.items} />
          </div>
        </section>
      )}

      {help && (
        <section id="help" className="grid lg:grid-cols-2">
          <div className="flex flex-col justify-center px-[clamp(1.25rem,5vw,6rem)] py-18 lg:order-2 lg:py-28">
            <h2 className="max-w-[15ch] text-title">{help.heading}</h2>
            <Prose text={help.body} className="mt-7 max-w-[50ch] text-lead text-slate" />
            <TextLink href={to('/claims')} className="mt-9 self-start text-lg text-blue">{d.cta.claims}</TextLink>
          </div>
          <Photo src={image('energy') ?? ''} film={filmFor(image('energy'))} sizes="(min-width: 1024px) 95vw, 120vw" className="aspect-4/3 lg:aspect-auto lg:min-h-[46rem]" />
        </section>
      )}

      <CtaBand locale={lang} section={cta} image="/images/scenes/kirkuk-flare.jpg" label={d.cta.consultation} />
    </>
  );
}
