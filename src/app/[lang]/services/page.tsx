import type { Metadata } from 'next';
import { Ledger } from '@/components/blocks';
import { CtaBand } from '@/components/cta-band';
import { PageHeader } from '@/components/page-header';
import { RiskSection } from '@/components/risk-section';
import { SectionNav } from '@/components/section-nav';
import { ButtonLink, Photo, Prose, SplitSection, TextLink } from '@/components/ui';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getDocuments, getPage, getSectors } from '@/lib/content';
import { filmFor } from '@/lib/scenes';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/services'>): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'services');
  return pageMetadata({ locale: lang, path: '/services', title: p.seoTitle, description: p.seoDescription, image: p.image });
}

/** Four services in the order a client meets them: before the policy, while it is arranged, and after a loss. */
export default async function Services({ params }: PageProps<'/[lang]/services'>) {
  const lang = (await params).lang as Locale;
  const [p, claimsPage, sectors, documents] = await Promise.all([getPage(lang, 'services'), getPage(lang, 'claims'), getSectors(lang), getDocuments(lang)]);
  const charter = documents.find((x) => x.slug === 'charter');
  const d = t(lang);
  const to = (path: string) => localePath(lang, path);
  const [overview, risk, approach, contract, surveys, claims, working, cta] = ['overview', 'risk-management', 'risk-approach', 'contract-review', 'surveys', 'claims', 'working', 'cta'].map(p.section);
  const image = (slug: string) => sectors.find((s) => s.slug === slug)?.image ?? '';
  const panels = [
    { section: contract, image: image('transportation'), href: '/contact', label: d.cta.askContract },
    { section: surveys, image: '/images/scenes/cranes.jpg', href: '/contact', label: d.cta.askSurvey },
    { section: claims, image: claimsPage.image ?? '', href: '/claims', label: d.cta.claims },
  ];

  return (
    <>
      <PageHeader locale={lang} size="tall" crumbs={[{ name: d.nav.services, path: '/services' }]} heading={p.heading} intro={p.intro} image={p.image}>
        <ButtonLink href={to('/contact')} tone="accent">{d.cta.speak}</ButtonLink>
      </PageHeader>
      <SectionNav label={d.sector.onThisPage} items={d.services} />

      {overview && <SplitSection large id="overview" heading={overview.heading}><Prose text={overview.body} className="text-lead text-slate" />
        <p className="mt-8 flex flex-wrap gap-x-10 gap-y-4 text-lg text-blue"><TextLink href={to('/key-facts')}>{d.nav.keyFacts}</TextLink><TextLink href={to('/faqs')}>{d.cta.faqs}</TextLink></p>
      </SplitSection>}

      {risk && <RiskSection section={risk} d={d.risk} />}
      {approach && (
        <section id="risk-approach" className="band">
          <div className="wrap">
            <div className="mb-14 grid gap-x-14 gap-y-6 lg:mb-20 lg:grid-cols-12"><h2 className="max-w-[12ch] text-title lg:col-span-6">{approach.heading}</h2><p className="max-w-[52ch] text-lead text-slate lg:col-span-6">{approach.body}</p></div>
            <Ledger items={approach.items} />
          </div>
        </section>
      )}

      {panels.map(({ section: s, image: src, href, label }, n) => s && (
        <section key={s.id} id={s.id} className="grid lg:grid-cols-2">
          <Photo src={src} film={filmFor(src)} sizes="(min-width: 1024px) 95vw, 120vw" className={`aspect-4/3 lg:aspect-auto lg:min-h-[42rem] ${n % 2 ? 'lg:order-2' : ''}`} />
          <div className="flex flex-col justify-center px-[clamp(1.25rem,5vw,6rem)] py-16 lg:py-24">
            <h2 className="max-w-[13ch] text-title">{s.heading}</h2>
            <Prose text={s.body} className="mt-7 max-w-[48ch] text-lead text-slate" />
            <TextLink href={to(href)} className="mt-9 self-start text-lg text-blue">{label}</TextLink>
          </div>
        </section>
      ))}

      {working && (
        <section id="working" className="band bg-offwhite">
          <div className="wrap"><h2 className="mb-14 max-w-[14ch] text-title lg:mb-20">{working.heading}</h2><Ledger items={working.items} />
            <p className="mt-14 flex flex-wrap gap-x-10 gap-y-4 text-lg text-blue lg:mt-18">
              <TextLink href={to('/corporate-governance/solvency')}>{d.cta.solvency}</TextLink>
              <TextLink href={to('/company-structure')}>{d.cta.structure}</TextLink>
              {charter && <a href={charter.href} className="link-line font-semibold">{d.cta.charter}</a>}
            </p>
          </div>
        </section>
      )}
      <CtaBand locale={lang} section={cta} image="/images/pages/iraqi-businesses/image.jpg" label={d.cta.speak} />
    </>
  );
}
