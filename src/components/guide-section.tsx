import { InquiryGuide } from './inquiry-guide';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getPage, getSectors } from '@/lib/content';

/** The three-question guide. Its text is edited once, under Insurance Solutions, and shown wherever this is used. */
export async function GuideSection({ locale }: { locale: Locale }) {
  const [page, sectors] = await Promise.all([getPage(locale, 'insurance-solutions'), getSectors(locale)]);
  const guide = page.section('guide');
  if (!guide) return null;
  return (
    <section id="guide" className="band bg-offwhite">
      <div className="wrap grid gap-x-12 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="text-title">{guide.heading}</h2>
          <p className="mt-5 max-w-[48ch] text-lead text-slate">{guide.body}</p>
        </div>
        <div className="lg:col-span-7">
          <InquiryGuide
            d={t(locale).guide}
            sectors={sectors.map((s) => {
              const href = localePath(locale, `/insurance-solutions/${s.slug}`);
              return { slug: s.slug, name: s.name, summary: s.summary, href, inquiry: `${href}#inquiry`, information: [...s.information] };
            })}
          />
        </div>
      </div>
    </section>
  );
}
