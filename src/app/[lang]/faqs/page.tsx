import type { Metadata } from 'next';
import { CtaBand } from '@/components/cta-band';
import { FaqSearch } from '@/components/faq-search';
import { PageHeader } from '@/components/page-header';
import { JsonLd } from '@/components/ui';
import { t } from '@/i18n';
import type { Locale } from '@/i18n/config';
import { getGeneralFaqs, getPage, getSectors } from '@/lib/content';
import { faqSchema } from '@/lib/schema-org';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/faqs'>): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'faqs');
  return pageMetadata({ locale: lang, path: '/faqs', title: p.seoTitle, description: p.seoDescription, image: p.image });
}

export default async function Faqs({ params }: PageProps<'/[lang]/faqs'>) {
  const lang = (await params).lang as Locale;
  const [p, general, sectors, about] = await Promise.all([getPage(lang, 'faqs'), getGeneralFaqs(lang), getSectors(lang), getPage(lang, 'about')]);
  const d = t(lang);
  const pick = (list: typeof general) => list.map(({ question, answer }) => ({ question, answer }));
  // Several sectors share a few answers. Show each of those once, under General.
  const counts = new Map<string, number>();
  sectors.forEach((s) => s.faqs.forEach((f) => counts.set(f.question, (counts.get(f.question) ?? 0) + 1)));
  const shared = sectors.flatMap((s) => s.faqs).filter((f, i, a) => counts.get(f.question)! > 1 && a.findIndex((x) => x.question === f.question) === i);
  const groups = [
    { id: 'general', name: 'General', faqs: pick([...general, ...shared]) },
    ...sectors.map((s) => ({ id: s.slug, name: s.name, faqs: pick(s.faqs.filter((f) => counts.get(f.question) === 1)) })),
  ];
  return (
    <>
      <PageHeader locale={lang} crumbs={[{ name: d.nav.faqs, path: '/faqs' }]} heading={p.heading} intro={p.intro} />
      <section className="band"><div className="wrap"><FaqSearch groups={groups} d={d.search} /></div></section>
      <CtaBand locale={lang} section={p.section('cta')} image={about.image} label={d.cta.speak} />
      <JsonLd data={faqSchema(groups[0].faqs)} />
    </>
  );
}
