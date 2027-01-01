import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { KeyFactsIndex } from '@/components/key-facts-index';
import { PageHeader } from '@/components/page-header';
import { ButtonLink, TextLink } from '@/components/ui';
import { t } from '@/i18n';
import { localePath, locales, type Locale } from '@/i18n/config';
import { getKeyFacts, getSector } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

type Props = PageProps<'/[lang]/key-facts/[slug]'>;

export async function generateStaticParams() {
  const all = await Promise.all(locales.map(async (lang) => (await getKeyFacts(lang)).map(({ slug }) => ({ lang, slug }))));
  return all.flat();
}

const find = async (lang: string, slug: string) => (await getKeyFacts(lang as Locale)).find((f) => f.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const f = await find(lang, slug);
  if (!f) return {};
  return pageMetadata({ locale: lang as Locale, path: `/key-facts/${slug}`, title: f.seoTitle, description: f.seoDescription });
}

const anchor = (heading: string) => heading.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

/** A reference document: contents on one side, the facts in order on the other. */
export default async function KeyFactsPage({ params }: Props) {
  const { lang: rawLang, slug } = await params;
  const lang = rawLang as Locale;
  const f = await find(lang, slug);
  const s = f?.sector ? await getSector(lang, f.sector) : undefined;
  if (!f || !s) notFound();
  const d = t(lang);
  const cover = localePath(lang, `/insurance-solutions/${s.slug}`);
  return (
    <>
      <PageHeader locale={lang} heading={`${f.name} ${d.keyFacts.suffix}`} intro={f.intro} image={s.image} position={s.imagePosition}
        crumbs={[{ name: d.nav.keyFacts, path: '/key-facts' }, { name: f.name, path: `/key-facts/${slug}` }]}>
        <ButtonLink href={`${cover}#inquiry`} tone="accent">{d.cta.discuss}</ButtonLink>
      </PageHeader>

      <div className="band">
        <div className="wrap grid gap-x-14 gap-y-14 lg:grid-cols-12">
          <nav aria-label={d.keyFacts.contents} className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <h2 className="text-xl">{d.keyFacts.contents}</h2>
              <ul className="mt-4">
                {f.sections.map((x) => <li key={x.heading}><a href={`#${anchor(x.heading)}`} className="flex min-h-10 pointer-coarse:min-h-11 items-center text-slate transition-colors hover:text-blue">{x.heading}</a></li>)}
              </ul>
              <p className="mt-8 border-t border-mist pt-6 text-slate">{d.keyFacts.see}<br /><TextLink href={cover} className="mt-2 inline-block text-lg text-blue">{s.name}</TextLink></p>
            </div>
          </nav>
          <div className="space-y-18 lg:col-span-8 lg:space-y-24">
            {f.sections.map((x) => (
              <section key={x.heading} id={anchor(x.heading)}>
                <h2 className="max-w-[20ch] text-section">{x.heading}</h2>
                {x.text && <p className="mt-5 max-w-[62ch] text-lead text-slate">{x.text}</p>}
                {x.rows.length > 0 && (
                  <dl className="mt-8 border-t border-mist">
                    {x.rows.map((r) => (
                      <div key={r.title} className="grid gap-x-10 gap-y-1.5 border-b border-mist py-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                        <dt className="text-lg font-semibold leading-snug">{r.title}</dt>
                        <dd className="text-slate">{r.text}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {x.points.length > 0 && (
                  <ul className={`mt-8 grid gap-x-10 gap-y-3 ${x.points.length > 12 ? 'sm:grid-cols-2' : ''}`}>
                    {x.points.map((p) => (
                      <li key={p} className="flex max-w-[62ch] gap-4"><svg aria-hidden="true" viewBox="0 0 16 12" className={`mt-2 h-3 w-4 shrink-0 ${/exclusion|pre-existing|not covered/i.test(x.heading) ? 'text-slate' : 'text-leaf'}`}><path d={/exclusion|pre-existing|not covered/i.test(x.heading) ? 'M2 6h12' : 'm1 6 5 5L15 1'} fill="none" stroke="currentColor" strokeWidth="2.25" /></svg>{p}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
            <p className="max-w-[62ch] border-s-[3px] border-blue ps-5 text-slate">{d.sector.limitsNote}</p>
          </div>
        </div>
      </div>

      <KeyFactsIndex locale={lang} sector={[s.slug]} current={slug} />
    </>
  );
}
