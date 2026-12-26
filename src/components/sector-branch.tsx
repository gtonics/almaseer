import { FilmBand, Ledger } from './blocks';
import { Points } from './ui';
import type { Dictionary } from '@/i18n';
import type { Sector } from '@/lib/content';

/** One half of a sector that covers two kinds of business. It opens on its own film, so the change is unmistakable. */
export function SectorBranch({ branch: b, d }: { branch: Sector['branches'][number]; d: Dictionary['sector'] }) {
  const list = (heading: string, items: readonly string[]) => (
    <div>
      <h3 className="text-section">{heading}</h3>
      <ul className="mt-7 space-y-3">{items.map((x) => <li key={x} className="max-w-[34ch] text-xl font-semibold leading-snug [font-stretch:106%]">{x}</li>)}</ul>
    </div>
  );
  return (
    <div id={b.id}>
      <FilmBand image={b.image} shade="foot" className="flex min-h-[72svh] flex-col justify-end">
        <div className="wrap grid items-end gap-x-14 gap-y-6 pb-14 pt-48 lg:grid-cols-12 lg:pb-18">
          <h2 className="text-[clamp(2.75rem,1rem+6.6vw,7.5rem)] leading-[0.95] tracking-[-0.035em] lg:col-span-7">{b.name}</h2>
          <p className="max-w-[46ch] text-lead lg:col-span-5">{b.text}</p>
        </div>
      </FilmBand>
      <div className="band">
        <div className="wrap"><h3 className="mb-12 text-section text-slate lg:mb-16">{d.covers}</h3><Ledger items={b.covers} /></div>
      </div>
      <div className="band bg-offwhite">
        <div className="wrap space-y-18 lg:space-y-24">
          <div className="grid gap-x-14 gap-y-14 lg:grid-cols-2">{list(d.who, b.audiences)}{list(d.risks, b.risks)}</div>
          {b.notes.length > 0 && <Points items={b.notes} columns={b.notes.length > 2 ? 3 : 2} />}
          {b.limits.length > 0 && (
            <div>
              <h3 className="text-section">{d.limits}</h3>
              <p className="mt-4 max-w-[62ch] text-slate">{d.limitsNote}</p>
              <dl className="mt-10 grid gap-x-14 gap-y-10 lg:grid-cols-2">
                {b.limits.map((r) => (
                  <div key={r.label} className="flex flex-col-reverse justify-end"><dt className="mt-2.5 text-lead text-slate">{r.label}</dt><dd className="max-w-[22ch] text-balance text-[clamp(1.625rem,1.2rem+1.7vw,2.875rem)] font-[560] leading-[1.08] tracking-[-0.022em] [font-stretch:112%]">{r.value}</dd></div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
