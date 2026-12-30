import type { Metadata } from 'next';
import { CtaBand } from '@/components/cta-band';
import { PageHeader } from '@/components/page-header';
import { Prose, SplitSection, TextLink } from '@/components/ui';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getPage } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

type Props = PageProps<'/[lang]/corporate-governance/solvency'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'solvency');
  return pageMetadata({ locale: lang, path: '/corporate-governance/solvency', title: p.seoTitle, description: p.seoDescription, image: p.image });
}

export default async function Solvency({ params }: Props) {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'solvency');
  const d = t(lang);
  const to = (path: string) => localePath(lang, path);
  const [meaning, standards, charges, cta] = ['meaning', 'standards', 'charges', 'cta'].map(p.section);

  return (
    <>
      <PageHeader locale={lang} crumbs={[{ name: d.nav.governance, path: '/corporate-governance' }, { name: d.nav.solvency, path: '/corporate-governance/solvency' }]} heading={p.heading} intro={p.intro} image={p.image} />

      {meaning && (
        <section id="meaning" className="on-dark band bg-blue text-white">
          <div className="wrap">
            <h2 className="max-w-[17ch] text-[clamp(2.5rem,1.2rem+4.6vw,5.5rem)] leading-[1.02] tracking-[-0.03em]">{meaning.heading}</h2>
            <p className="mt-10 max-w-[52ch] text-lead lg:mt-14 lg:text-2xl lg:leading-normal">{meaning.body}</p>
          </div>
        </section>
      )}

      {standards && (
        <SplitSection large id="standards" heading={standards.heading}>
          <Prose text={standards.body} className="text-lead text-slate" />
          <a href="https://www.ifrs.org" rel="noopener" className="link-line mt-8 inline-block text-lg font-semibold text-blue">{d.cta.ifrs}</a>
        </SplitSection>
      )}

      {charges && (
        <SplitSection large id="charges" heading={charges.heading} className="bg-offwhite">
          <Prose text={charges.body} className="text-lead text-slate" />
          <TextLink href={to('/corporate-governance/risk-management')} className="mt-8 inline-block text-lg text-blue">{d.cta.corporateRisk}</TextLink>
        </SplitSection>
      )}
      <CtaBand locale={lang} section={cta} image="/images/pages/services/image.jpg" label={d.cta.contact} />
    </>
  );
}
