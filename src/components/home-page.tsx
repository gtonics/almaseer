import type { Metadata } from 'next';
import { AudienceDoors } from '@/components/audience-doors';
import { CoverLayers } from '@/components/cover-layers';
import { GuideSection } from '@/components/guide-section';
import { Hero } from '@/components/hero';
import { LiveField } from '@/components/live/live-field';
import { MarketShare } from '@/components/market-share';
import { OilGasFeature } from '@/components/oil-gas-feature';
import { Picture } from '@/components/picture';
import { SectorIndex } from '@/components/sector-index';
import { ButtonLink, TextLink } from '@/components/ui';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getCompany, getMarket, getPage, getSectors, getStory } from '@/lib/content';
import { filmFor } from '@/lib/scenes';
import { pageMetadata } from '@/lib/seo';

export async function homeMetadata(lang: Locale): Promise<Metadata> {
  const p = await getPage(lang, 'home');
  return pageMetadata({ locale: lang, path: '/', title: p.seoTitle, description: p.seoDescription });
}

/** Pictures for the list of sectors that differ from the sector's own page. The opening already shows the Energy page's film. */
const indexPictures: Record<string, { image: string; position: string }> = {
  energy: { image: '/images/scenes/refinery-day.jpg', position: '62% 50%' },
  'private-medical': { image: '/images/scenes/hospital-room.jpg', position: '82% 50%' },
};

/**
 * The page moves from who Almaseer Insurance insures, to what it covers with Oil & Gas first, to its place in the market and who
 * stands behind the cover, and ends with help to start.
 */
export async function HomePage({ lang }: { lang: Locale }) {
  const [p, story, international, claimsPage, sectors, market, company] = await Promise.all([
    getPage(lang, 'home'), getStory(lang), getPage(lang, 'international-businesses'), getPage(lang, 'claims'), getSectors(lang), getMarket(lang), getCompany(lang),
  ]);
  const d = t(lang);
  const to = (path: string) => localePath(lang, path);
  const sectorPath = (slug: string) => to(`/insurance-solutions/${slug}`);
  const [solutions, expertise, cta] = ['solutions', 'expertise', 'cta'].map(p.section);
  const layers = international.section('layers');
  const first = sectors[0];
  const phone = <a href={`tel:${company.phonePrimary.replace(/\s/g, '')}`} className="link-line text-lg font-semibold"><bdi dir="ltr">{company.phonePrimary}</bdi></a>;

  return (
    <>
      <Hero heading={p.heading} intro={p.intro} image={first.image} position={first.imagePosition} film={filmFor(first.image)} motion={d.motion}>
        <ButtonLink href={to('/contact')} tone="accent">{d.cta.speak}</ButtonLink>
        <TextLink href="#sectors" className="text-lg">{d.cta.findCover}</TextLink>
      </Hero>

      <section id="who" className="bg-white">
        <div className="wrap py-18 lg:py-28">
          <h2 className="max-w-[17ch] text-title">{story.doorsHeading}</h2>
          <p className="mb-12 mt-5 max-w-[60ch] text-lead text-slate lg:mb-16">{story.doorsBody}</p>
          <AudienceDoors doors={story.doors.map((x) => ({ ...x, href: to(x.path), film: filmFor(x.image) }))} />
        </div>
      </section>

      <OilGasFeature locale={lang} />

      {solutions && (
        <SectorIndex heading={solutions.heading}
          sectors={sectors.map((s) => {
            const { image, position } = indexPictures[s.slug] ?? { image: s.image, position: s.imagePosition };
            return { href: sectorPath(s.slug), name: s.name, summary: s.summary, image, position, film: filmFor(image) };
          })} />
      )}

      {market.show && (
        <MarketShare share={market.share ?? 0} heading={market.heading} text={market.text} source={market.source} d={d.market} />
      )}

      {expertise && layers && (
        <section className="on-dark band relative isolate overflow-clip bg-midnight text-white">
          <LiveField />
          <div className="wrap">
            <h2 className="max-w-[16ch] text-title">{expertise.heading}</h2>
            <p className="mb-14 mt-6 max-w-[50ch] text-lead text-steel lg:mb-18">{expertise.body}</p>
            <CoverLayers map={d.map} layers={layers.items} d={d.layers} />
            <TextLink href={to('/international-businesses')} className="mt-12 inline-block text-lg">{d.cta.international}</TextLink>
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
