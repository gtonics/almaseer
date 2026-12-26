import type { Metadata } from 'next';
import { ContractReader } from '@/components/contract-reader';
import { CoverLayers } from '@/components/cover-layers';
import { GuideSection } from '@/components/guide-section';
import { Hero } from '@/components/hero';
import { LiveField } from '@/components/live/live-field';
import { MarketShare } from '@/components/market-share';
import { Picture } from '@/components/picture';
import { ProjectJourney } from '@/components/project-journey';
import { SectorIndex } from '@/components/sector-index';
import { ButtonLink, Photo, TextLink } from '@/components/ui';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getCompany, getMarket, getPage, getSectors, getStory } from '@/lib/content';
import { filmFor } from '@/lib/scenes';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]'>): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'home');
  return pageMetadata({ locale: lang, path: '/', title: p.seoTitle, description: p.seoDescription });
}

/**
 * The page follows one contract: what it asks for, the project it covers, who stands behind the cover, what happens
 * after a loss, and what to know before buying. The last section asks for that contract.
 */
export default async function Home({ params }: PageProps<'/[lang]'>) {
  const lang = (await params).lang as Locale;
  const [p, story, international, claimsPage, sectors, market, company] = await Promise.all([
    getPage(lang, 'home'), getStory(lang), getPage(lang, 'international-businesses'), getPage(lang, 'claims'), getSectors(lang), getMarket(lang), getCompany(lang),
  ]);
  const d = t(lang);
  const to = (path: string) => localePath(lang, path);
  const sectorPath = (slug: string) => to(`/insurance-solutions/${slug}`);
  const [solutions, expertise, claims, limits, cta] = ['solutions', 'expertise', 'claims', 'limits', 'cta'].map(p.section);
  const layers = international.section('layers');
  const first = sectors[0];
  const claimsImage = sectors.find((s) => s.slug === 'liability')?.image ?? first.image;
  const phone = <a href={`tel:${company.phonePrimary.replace(/\s/g, '')}`} className="link-line text-lg font-semibold"><bdi dir="ltr">{company.phonePrimary}</bdi></a>;

  return (
    <>
      <Hero heading={p.heading} intro={p.intro} image={first.image} position={first.imagePosition} film={filmFor(first.image)} motion={d.motion}>
        <ButtonLink href={to('/contact')} tone="accent">{d.cta.speak}</ButtonLink>
        <TextLink href="#sectors" className="text-lg">{d.cta.findCover}</TextLink>
      </Hero>

      <section id="contract" className="band bg-offwhite">
        <div className="wrap">
          <div className="mb-14 grid items-end gap-x-14 gap-y-6 lg:mb-20 lg:grid-cols-12">
            <h2 className="max-w-[12ch] text-title lg:col-span-7">{story.contractHeading}</h2>
            <p className="max-w-[46ch] text-lead text-slate lg:col-span-5">{story.contractBody}</p>
          </div>
          <ContractReader d={d.home} note={story.contractNote} clauses={story.clauses.map((c) => ({ ...c, href: c.sector ? sectorPath(c.sector) : null }))} />
        </div>
      </section>

      <ProjectJourney heading={story.journeyHeading} body={story.journeyBody} d={d.home}
        stages={story.stages.map((s) => ({ ...s, href: sectorPath(s.sector), film: filmFor(s.image) }))} />

      {market.show && (
        <MarketShare share={market.share ?? 0} heading={market.heading} text={market.text} source={market.source} d={d.market}>
          <TextLink href={to('/key-facts')} className="text-lg">{d.cta.keyFacts}</TextLink>
        </MarketShare>
      )}

      {solutions && (
        <SectorIndex heading={solutions.heading}
          sectors={sectors.map((s) => ({ href: sectorPath(s.slug), name: s.name, summary: s.summary, image: s.image, position: s.imagePosition, film: filmFor(s.image) }))} />
      )}

      {expertise && layers && (
        <section className="on-dark band relative isolate overflow-clip bg-midnight text-white">
          <LiveField />
          <div className="wrap">
            <h2 className="max-w-[16ch] text-title">{expertise.heading}</h2>
            <p className="mb-14 mt-6 max-w-[50ch] text-lead text-steel lg:mb-18">{expertise.body}</p>
            <CoverLayers mapLabel={d.map.label} layers={layers.items} label={expertise.heading} />
            <TextLink href={to('/international-businesses')} className="mt-12 inline-block text-lg">{d.cta.international}</TextLink>
          </div>
        </section>
      )}

      {claims && (
        <section className="grid lg:grid-cols-2">
          <Photo src={claimsImage} film={filmFor(claimsImage)} sizes="(min-width: 1024px) 95vw, 120vw" className="aspect-4/3 lg:aspect-auto lg:min-h-[52rem]" />
          <div className="flex flex-col justify-center px-[clamp(1.25rem,5vw,6rem)] py-18 lg:py-28">
            <h2 className="max-w-[15ch] text-title">{claims.heading}</h2>
            <p className="mt-6 max-w-[44ch] text-lead text-slate">{claims.body}</p>
            <dl className="mt-12 space-y-8">
              {claims.items.map((i) => (
                <div key={i.title} className="flex flex-col-reverse">
                  <dt className="mt-1 max-w-[34ch] text-lead text-slate">{i.text}</dt>
                  <dd className="text-[clamp(2.5rem,4.4vw,4.25rem)] font-[560] leading-none tracking-[-0.03em] [font-stretch:112%]">{i.title}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-5">
              <ButtonLink href={to('/claims#report')}>{d.home.reportLoss}</ButtonLink>
              {phone}
            </div>
          </div>
        </section>
      )}

      {limits && (
        <section className="band bg-offwhite">
          <div className="wrap grid gap-x-14 gap-y-12 lg:grid-cols-12">
            <h2 className="max-w-[12ch] text-section lg:col-span-4">{limits.heading}</h2>
            <ul className="space-y-9 lg:col-span-8 lg:space-y-11">
              {limits.items.map((i) => (
                <li key={i.title} className="max-w-[32ch] text-[clamp(1.5rem,1.1rem+1.6vw,2.5rem)] font-[560] leading-[1.18] tracking-[-0.018em] text-slate [font-stretch:108%]">
                  <span className="text-ink">{i.title}</span> {i.text}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <GuideSection locale={lang} />

      {cta && (
        <section className="on-dark relative isolate flex min-h-[86svh] flex-col justify-end overflow-hidden bg-midnight text-white">
          {claimsPage.image && <div className="absolute inset-0 -z-20"><Picture src={claimsPage.image} film={filmFor(claimsPage.image)} sizes="max(100vw, 178vh)" quality={80} /></div>}
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-midnight from-5% via-midnight/72 via-50% to-midnight/5" />
          <div className="wrap pb-16 pt-40 lg:pb-24">
            <h2 className="max-w-[10ch] text-[clamp(2.75rem,1rem+7.4vw,8.25rem)] leading-[0.96] tracking-[-0.035em]">{cta.heading}</h2>
            <div className="mt-10 grid items-end gap-x-12 gap-y-8 lg:grid-cols-12">
              <p className="max-w-[46ch] text-lead lg:col-span-7">{cta.body}</p>
              <div className="flex flex-wrap items-center gap-x-8 gap-y-5 lg:col-span-5 lg:justify-end">
                <ButtonLink href={to('/contact')} tone="accent">{d.cta.consultation}</ButtonLink>
                {phone}
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
