import type { Metadata } from 'next';
import { Staircase } from '@/components/blocks';
import { CtaBand } from '@/components/cta-band';
import { GuideSection } from '@/components/guide-section';
import { PageHeader } from '@/components/page-header';
import { ProjectJourney } from '@/components/project-journey';
import { SolutionsBrowser } from '@/components/solutions-browser';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getPage, getSectors, getStory } from '@/lib/content';
import { filmFor } from '@/lib/scenes';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/insurance-solutions'>): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'insurance-solutions');
  return pageMetadata({ locale: lang, path: '/insurance-solutions', title: p.seoTitle, description: p.seoDescription, image: p.image });
}

export default async function Solutions({ params }: PageProps<'/[lang]/insurance-solutions'>) {
  const lang = (await params).lang as Locale;
  const [p, sectors, story] = await Promise.all([getPage(lang, 'insurance-solutions'), getSectors(lang), getStory(lang)]);
  const d = t(lang);
  const to = (path: string) => localePath(lang, path);
  const [process, cta] = ['process', 'cta'].map(p.section);

  return (
    <>
      <PageHeader locale={lang} crumbs={[{ name: d.nav.solutions, path: '/insurance-solutions' }]} heading={p.heading} intro={p.intro} image={p.image} />
      <section className="pt-[clamp(3.5rem,2rem+4vw,6rem)]">
        <h2 className="sr-only">{d.nav.allSolutions}</h2>
        <SolutionsBrowser d={d.search} entries={sectors.map((s) => ({
          slug: s.slug, href: to(`/insurance-solutions/${s.slug}`), name: s.name, summary: s.summary, image: s.image, position: s.imagePosition, film: filmFor(s.image),
          text: [s.keywords, ...s.covers.map((c) => c.title), ...s.audiences].join(' '),
        }))} />
      </section>
      <div className="mt-1.5">
        <ProjectJourney heading={story.journeyHeading} body={story.journeyBody} d={d.home}
          stages={story.stages.map((s) => ({ ...s, href: to(`/insurance-solutions/${s.sector}`), film: filmFor(s.image) }))} />
      </div>
      <GuideSection locale={lang} />
      {process && (
        <section id="process" className="band">
          <div className="wrap"><h2 className="mb-14 max-w-[13ch] text-title lg:-mb-20">{process.heading}</h2><div className="text-white"><Staircase items={process.items} /></div></div>
        </section>
      )}
      <CtaBand locale={lang} section={cta} image={sectors.find((s) => s.slug === 'research-development')?.image} label={d.cta.speak} />
    </>
  );
}
