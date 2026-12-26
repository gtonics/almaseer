import type { Metadata } from 'next';
import { PageHeader } from '@/components/page-header';
import { Prose, SplitSection } from '@/components/ui';
import { t } from '@/i18n';
import type { Locale } from '@/i18n/config';
import { getPage } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/legal'>): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'legal');
  return pageMetadata({ locale: lang, path: '/legal', title: p.seoTitle, description: p.seoDescription, image: p.image });
}

export default async function Legal({ params }: PageProps<'/[lang]/legal'>) {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'legal');
  return (
    <>
      <PageHeader locale={lang} crumbs={[{ name: t(lang).nav.legal, path: '/legal' }]} heading={p.heading} intro={p.intro} />
      <div className="py-10 [&>section]:py-10">
        {p.sections.map((s) => <SplitSection key={s.id} id={s.id} heading={s.heading}><Prose text={s.body} className="text-slate" /></SplitSection>)}
      </div>
    </>
  );
}
