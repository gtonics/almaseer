import type { Metadata } from 'next';
import { Ledger } from '@/components/blocks';
import { CtaBand } from '@/components/cta-band';
import { DefenceMatrix } from '@/components/defence-matrix';
import { LiveField } from '@/components/live/live-field';
import { PageHeader } from '@/components/page-header';
import { RiskWheel } from '@/components/risk-wheel';
import { TextLink } from '@/components/ui';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getPage } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

type Props = PageProps<'/[lang]/corporate-governance/risk-management'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'corporate-risk-management');
  return pageMetadata({ locale: lang, path: '/corporate-governance/risk-management', title: p.seoTitle, description: p.seoDescription, image: p.image });
}

export default async function CorporateRiskManagement({ params }: Props) {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'corporate-risk-management');
  const d = t(lang);
  const to = (path: string) => localePath(lang, path);
  const [categories, matrix, model, cta] = ['categories', 'matrix', 'model', 'cta'].map(p.section);

  return (
    <>
      <PageHeader locale={lang} crumbs={[{ name: d.nav.governance, path: '/corporate-governance' }, { name: d.nav.corporateRisk, path: '/corporate-governance/risk-management' }]} heading={p.heading} intro={p.intro} image={p.image} />

      {categories && (
        <section id="categories" className="band">
          <div className="wrap grid items-center gap-x-14 gap-y-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="text-title">{categories.heading}</h2>
              <p className="mt-6 max-w-[44ch] text-lead text-slate">{categories.body}</p>
            </div>
            <div className="lg:col-span-7"><RiskWheel label={categories.heading} items={categories.items.map((i) => i.title)} /></div>
          </div>
        </section>
      )}

      {matrix && (
        <section id="matrix" className="on-dark relative isolate overflow-clip band bg-midnight text-white">
          <LiveField />
          <div className="wrap">
            <div className="mb-14 grid items-end gap-x-14 gap-y-5 lg:mb-18 lg:grid-cols-12">
              <h2 className="text-title lg:col-span-6">{matrix.heading}</h2><p className="text-lead text-steel lg:col-span-6">{matrix.body}</p>
            </div>
            <DefenceMatrix items={matrix.items} />
          </div>
        </section>
      )}

      {model && (
        <section id="model" className="band">
          <div className="wrap">
            <div className="mb-14 grid gap-x-14 gap-y-6 lg:mb-20 lg:grid-cols-12"><h2 className="max-w-[12ch] text-title lg:col-span-6">{model.heading}</h2><p className="max-w-[56ch] text-lead text-slate lg:col-span-6">{model.body}</p></div>
            <Ledger items={model.items} />
            <TextLink href={to('/corporate-governance/solvency')} className="mt-14 inline-block text-lg text-blue lg:mt-18">{d.cta.solvency}</TextLink>
          </div>
        </section>
      )}
      <CtaBand locale={lang} section={cta} image="/images/pages/corporate-governance/image.jpg" label={d.cta.contact} />
    </>
  );
}
