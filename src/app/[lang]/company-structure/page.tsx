import type { Metadata } from 'next';
import { CtaBand } from '@/components/cta-band';
import { OrgChart } from '@/components/org-chart';
import { PageHeader } from '@/components/page-header';
import { StaffPhoto } from '@/components/staff-photo';
import { TextLink } from '@/components/ui';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getPage, getPeople } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/company-structure'>): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const p = await getPage(lang, 'company-structure');
  return pageMetadata({ locale: lang, path: '/company-structure', title: p.seoTitle, description: p.seoDescription, image: p.image });
}

export default async function CompanyStructure({ params }: PageProps<'/[lang]/company-structure'>) {
  const lang = (await params).lang as Locale;
  const [p, people] = await Promise.all([getPage(lang, 'company-structure'), getPeople(lang)]);
  const d = t(lang);
  const [chart, advisory, cta] = ['chart', 'advisory', 'cta'].map(p.section);
  const staff = [...people.leadership, ...people.teams.flatMap((x) => x.people.map((y) => ({ ...y, team: x.name })))];

  return (
    <>
      <PageHeader locale={lang} crumbs={[{ name: d.nav.about, path: '/about' }, { name: d.nav.structure, path: '/company-structure' }]} heading={p.heading} intro={p.intro} image={p.image} />

      {chart && (
        <section id="com-structure" className="band">
          <div className="wrap">
            <div className="mb-14 grid items-end gap-x-14 gap-y-5 lg:mb-20 lg:grid-cols-12">
              <h2 className="text-title lg:col-span-6">{chart.heading}</h2>
              <p className="max-w-[52ch] text-lead text-slate lg:col-span-6">{chart.body}</p>
            </div>
            <OrgChart people={staff} />
          </div>
        </section>
      )}

      {advisory && (
        <section id="advisory" className="band bg-offwhite">
          <div className="wrap grid gap-x-14 gap-y-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="max-w-[14ch] text-section">{advisory.heading}</h2>
              <p className="mt-5 max-w-[46ch] text-lead text-slate">{advisory.body}</p>
              <TextLink href={localePath(lang, '/about#advisory')} className="mt-7 inline-block text-lg text-blue">{d.cta.board}</TextLink>
            </div>
            <ul className="space-y-7 lg:col-span-6">
              {people.advisory.map((x) => (
                <li key={x.name} className="flex items-center gap-5">
                  <StaffPhoto name={x.name} src={x.chartPhoto} />
                  <div><h3 className="text-2xl leading-tight">{x.name}</h3><p className="mt-1 text-slate">{x.role}</p></div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CtaBand locale={lang} section={cta} image="/images/pages/services/image.jpg" label={d.cta.speak} />
    </>
  );
}
