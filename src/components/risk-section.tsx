import { RiskField } from './risk-field';
import type { Dictionary } from '@/i18n';

type Section = { heading: string; body: string; items: readonly { title: string; text: string }[] };

/** Four ways to deal with a risk. The words live on the Services page in the CMS, so every page that shows this agrees. */
export function RiskSection({ section, d }: { section: Section; d: Dictionary['risk'] }) {
  return (
    <section id="risk-management" className="on-dark band bg-midnight text-white">
      <div className="wrap">
        <div className="mb-14 grid items-end gap-x-14 gap-y-5 lg:mb-18 lg:grid-cols-12">
          <h2 className="max-w-[13ch] text-title lg:col-span-6">{section.heading}</h2>
          <p className="text-lead text-steel lg:col-span-6">{section.body}</p>
        </div>
        <RiskField items={section.items} note={d.note} label={d.label} />
      </div>
    </section>
  );
}
