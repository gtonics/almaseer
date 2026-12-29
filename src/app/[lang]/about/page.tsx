import type { Metadata } from 'next';
import Image from 'next/image';
import { Ledger } from '@/components/blocks';
import { CtaBand } from '@/components/cta-band';
import { HistoryTimeline } from '@/components/history-timeline';
import { MarketMap } from '@/components/live/market-map';
import { PageHeader } from '@/components/page-header';
import { StaffPhoto } from '@/components/staff-photo';
import { Prose, SplitSection, TextLink } from '@/components/ui';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getPage, getPeople } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

/** Missing biographies are marked on the test site only. The public site leaves them out. */
const draft = process.env.VERCEL_ENV !== 'production';

export async function generateMetadata({ params }: PageProps<'/[lang]/about'>): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'about');
  return pageMetadata({ locale: lang, path: '/about', title: p.seoTitle, description: p.seoDescription, image: p.image });
}

export default async function About({ params }: PageProps<'/[lang]/about'>) {
  const lang = (await params).lang as Locale;
  const [p, people] = await Promise.all([getPage(lang, 'about'), getPeople(lang)]);
  const d = t(lang);
  const [overview, history, purpose, message, team, structure, advisory, regulation, markets, cta] =
    ['overview', 'history', 'purpose', 'message', 'people', 'structure', 'advisory', 'regulation', 'markets', 'cta'].map(p.section);

  return (
    <>
      <PageHeader locale={lang} crumbs={[{ name: d.nav.about, path: '/about' }]} heading={p.heading} intro={p.intro} image={p.image} />

      {overview && <SplitSection large id="overview" heading={overview.heading}><Prose text={overview.body} className="text-lead text-slate" /></SplitSection>}

      {history && <HistoryTimeline heading={history.heading} items={history.items} />}

      {message && (
        <section id="message" className="on-dark band bg-blue text-white">
          <figure className="wrap grid items-start gap-x-16 gap-y-10 lg:grid-cols-[15rem_minmax(0,1fr)] xl:gap-x-24">
            {message.image && (
              <div className="relative aspect-3/4 w-44 overflow-hidden bg-mist lg:w-60">
                <Image src={message.image} alt={message.items[0]?.title ?? ''} fill sizes="(min-width: 64rem) 15rem, 11rem" quality={80} className="object-cover object-top" />
              </div>
            )}
            <div className={message.image ? '' : 'lg:col-span-2'}>
              <h2 className="text-lead font-semibold tracking-normal">{message.heading}</h2>
              <blockquote className="mt-6 lg:mt-8">
                {message.body.split(/\n\s*\n/).filter(Boolean).map((text, i) => (
                  <p key={text.slice(0, 40)} className={i === 0
                    ? 'max-w-[30ch] text-[clamp(1.625rem,1.15rem+1.9vw,2.875rem)] font-[560] leading-[1.16] tracking-[-0.02em] [font-stretch:110%]'
                    : 'mt-7 max-w-[48ch] text-[clamp(1.1875rem,1.1rem+0.5vw,1.5rem)] leading-normal'}>{text}</p>
                ))}
              </blockquote>
              {message.items.map((i) => (
                <figcaption key={i.title} className="mt-9 border-s-[3px] border-lime ps-5 text-lead lg:mt-11"><span className="block font-semibold">{i.title}</span>{i.text}</figcaption>
              ))}
            </div>
          </figure>
        </section>
      )}

      {purpose && (
        <section id="purpose" className="band bg-offwhite">
          <div className="wrap"><h2 className="sr-only">{purpose.heading}</h2><Ledger items={purpose.items} /></div>
        </section>
      )}

      {team && (
        <section id="people" className="band">
          <div className="wrap">
            <div className="grid items-end gap-x-14 gap-y-5 lg:grid-cols-12">
              <h2 className="text-title lg:col-span-6">{team.heading}</h2>
              <p className="max-w-[48ch] text-lead text-slate lg:col-span-6">{team.body}</p>
            </div>
            <ul className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
              {people.leadership.map((x) => (
                <li key={x.name} className="max-sm:flex max-sm:items-center max-sm:gap-x-5">
                  <StaffPhoto large name={x.name} src={x.photo || x.chartPhoto} />
                  <div>
                    <h3 className="text-2xl leading-tight sm:mt-6">{x.name}</h3>
                    <p className="mt-1.5 font-semibold text-blue">{x.role}</p>
                    {(x.bio || draft) && <p className="mt-3 max-w-[40ch] text-slate">{x.bio || d.about.bioSoon}</p>}
                  </div>
                </li>
              ))}
            </ul>
            {structure && (
              <div id="structure" className="mt-20 grid scroll-mt-28 gap-x-14 gap-y-5 border-t border-mist pt-14 lg:mt-28 lg:grid-cols-12 lg:pt-20">
                <h2 className="text-section lg:col-span-6">{structure.heading}</h2>
                <div className="lg:col-span-6">
                  <p className="max-w-[52ch] text-lead text-slate">{structure.body}</p>
                  <TextLink href={localePath(lang, '/company-structure')} className="mt-7 inline-block text-lg text-blue">{d.cta.structure}</TextLink>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {advisory && (
        <section id="advisory" className="band bg-offwhite">
          <div className="wrap">
            <h2 className="max-w-[16ch] text-section">{advisory.heading}</h2>
            <p className="mb-14 mt-5 max-w-[56ch] text-lead text-slate lg:mb-18">{advisory.body}</p>
            <ul className="space-y-10 lg:space-y-12">
              {people.advisory.map((x) => (
                <li key={x.name} className="grid gap-x-14 gap-y-4 lg:grid-cols-12 lg:items-center">
                  <div className="flex items-center gap-5 lg:col-span-6"><StaffPhoto large name={x.name} src={x.photo || x.chartPhoto} /><h3 className="text-2xl leading-tight lg:text-3xl">{x.name}</h3></div>
                  <p className="max-w-[52ch] text-lead text-slate lg:col-span-6">{x.bio}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="on-dark band relative isolate overflow-clip bg-midnight text-white">
        <div className="wrap grid items-center gap-x-14 gap-y-14 lg:grid-cols-12">
          <div className="space-y-12 lg:col-span-6">
            {[markets, regulation].filter((s) => s !== undefined).map((s) => (
              <div key={s.id}><h2 className="max-w-[18ch] text-section">{s.heading}</h2><p className="mt-4 max-w-[54ch] text-lead text-steel">{s.body}</p></div>
            ))}
            <TextLink href={localePath(lang, '/corporate-governance')} className="inline-block text-lg">{d.cta.governance}</TextLink>
          </div>
          <div className="lg:col-span-6"><MarketMap label={d.map.label} cities={d.map.cities} strong className="max-w-none" /></div>
        </div>
      </section>

      <CtaBand locale={lang} section={cta} image="/images/pages/contact/image.jpg" label={d.cta.speak} />
    </>
  );
}
