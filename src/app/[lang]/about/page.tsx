import type { Metadata } from 'next';
import Image from 'next/image';
import { Ledger } from '@/components/blocks';
import { CtaBand } from '@/components/cta-band';
import { MarketMap } from '@/components/live/market-map';
import { PageHeader } from '@/components/page-header';
import { Prose, SplitSection, TextLink } from '@/components/ui';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getPage, getPeople } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/about'>): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'about');
  return pageMetadata({ locale: lang, path: '/about', title: p.seoTitle, description: p.seoDescription, image: p.image });
}

export default async function About({ params }: PageProps<'/[lang]/about'>) {
  const lang = (await params).lang as Locale;
  const [p, people] = await Promise.all([getPage(lang, 'about'), getPeople(lang)]);
  const d = t(lang);
  const [overview, history, purpose, message, team, advisory, regulation, markets, cta] =
    ['overview', 'history', 'purpose', 'message', 'people', 'advisory', 'regulation', 'markets', 'cta'].map(p.section);

  return (
    <>
      <PageHeader locale={lang} crumbs={[{ name: d.nav.about, path: '/about' }]} heading={p.heading} intro={p.intro} image={p.image} />

      {overview && <SplitSection large id="overview" heading={overview.heading}><Prose text={overview.body} className="text-lead text-slate" /></SplitSection>}

      {history && (
        <section id="history" className="on-dark band overflow-clip bg-midnight text-white">
          <div className="wrap">
            <h2 className="text-section text-steel">{history.heading}</h2>
            {/* Each year starts further along than the last. */}
            <ol className="mt-12 space-y-12 lg:mt-16 lg:space-y-10">
              {history.items.map((i, n) => (
                <li key={i.title} style={{ '--along': `${n * 6}vw` } as React.CSSProperties} className="grid items-end gap-x-10 gap-y-3 lg:ms-[min(var(--along),20rem)] lg:grid-cols-[auto_minmax(0,24rem)] lg:justify-start">
                  <h3 className="text-[clamp(5rem,1.5rem+14vw,13rem)] font-[560] leading-[0.8] tracking-[-0.055em] tabular-nums">{i.title}</h3>
                  <p className="text-lead text-steel lg:pb-1">{i.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {message && (
        <section id="message" className="on-dark band bg-blue text-white">
          <figure className="wrap grid items-center gap-x-14 gap-y-12 lg:grid-cols-12 xl:gap-x-20">
            {message.image && (
              <div className="relative aspect-3/4 w-full max-w-88 overflow-hidden bg-mist lg:col-span-4 lg:max-w-none">
                <Image src={message.image} alt={message.items[0]?.title ?? ''} fill sizes="(min-width: 64rem) 28rem, 22rem" quality={80} className="object-cover object-top" />
              </div>
            )}
            <div className={message.image ? 'lg:col-span-8' : 'lg:col-span-12'}>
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
            <ul className="mt-14 grid gap-x-14 gap-y-11 sm:grid-cols-2 lg:mt-20 lg:gap-y-16">
              {people.leadership.map((x) => (
                <li key={x.name}>
                  <h3 className="text-[clamp(2rem,1.2rem+2.9vw,3.75rem)] font-[560] leading-[1.02] tracking-[-0.03em]">{x.name}</h3>
                  <p className="mt-3 text-lead text-slate">{x.role}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {advisory && (
        <section id="advisory" className="band bg-offwhite">
          <div className="wrap">
            <h2 className="max-w-[16ch] text-section">{advisory.heading}</h2>
            <p className="mb-14 mt-5 max-w-[56ch] text-lead text-slate lg:mb-18">{advisory.body}</p>
            <Ledger items={people.advisory.map((x) => ({ title: x.name, text: x.bio }))} />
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
          <div className="lg:col-span-6"><MarketMap label={d.map.label} strong className="max-w-none" /></div>
        </div>
      </section>

      <CtaBand locale={lang} section={cta} image="/images/scenes/pumpjack.jpg" label={d.cta.speak} />
    </>
  );
}
