import type { ReactNode } from 'react';
import { FoldingTerm, term } from './folding-term';
import { LiveField } from './live/live-field';
import { Picture } from './picture';
import { filmFor } from '@/lib/scenes';

type Item = { title: string; text: string };

/** A section set over film. The shade is dark enough for body text anywhere on it. */
export function FilmBand({ image, id, className = '', shade = 'even', children }: { image?: string | null; id?: string; className?: string; shade?: 'even' | 'foot'; children: ReactNode }) {
  return (
    <section id={id} className={`on-dark relative isolate overflow-hidden bg-midnight text-white ${className}`}>
      {image ? (
        <>
          <div className="absolute inset-0 -z-20"><Picture src={image} film={filmFor(image)} sizes="max(100vw, 178vh)" quality={80} /></div>
          <div className={`absolute inset-0 -z-10 ${shade === 'even' ? 'bg-midnight/74' : 'bg-linear-to-t from-midnight from-5% via-midnight/76 via-55% to-midnight/5'}`} />
        </>
      ) : <LiveField />}
      {children}
    </section>
  );
}

/** Terms at reading distance, each with its explanation beside it. With fold, a phone shows the terms and opens each one on a tap. */
export function Ledger({ items, dark = false, fold = false }: { items: readonly Item[]; dark?: boolean; fold?: boolean }) {
  return (
    <dl className={fold ? 'max-lg:border-t max-lg:border-mist lg:space-y-12' : 'space-y-10 lg:space-y-12'}>
      {items.map((i) => fold ? <FoldingTerm key={i.title} {...i} /> : (
        <div key={i.title} className="grid gap-x-14 gap-y-2.5 lg:grid-cols-12">
          <dt className={term}>{i.title}</dt>
          <dd className={`max-w-[52ch] text-lead lg:col-span-6 ${dark ? 'text-steel' : 'text-slate'}`}>{i.text}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Reference facts: a quiet label over the value people came for. */
export function FactGrid({ items, columns = 3 }: { items: readonly (Item & { note?: string })[]; columns?: 2 | 3 }) {
  return (
    <dl className={`grid gap-x-12 gap-y-11 sm:grid-cols-2 ${columns === 3 ? 'lg:grid-cols-3' : ''}`}>
      {items.map((i) => (
        <div key={i.title}>
          <dt className="text-slate">{i.title}</dt>
          <dd className="mt-1.5 max-w-[24ch] text-xl font-semibold leading-snug [font-stretch:106%] lg:text-2xl lg:leading-snug">{i.text}</dd>
          {i.note && <dd className="mt-1.5 max-w-[34ch] text-slate">{i.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

const rise = ['bg-navy', 'bg-navy', 'bg-blue-deep', 'bg-blue', 'bg-lime text-midnight'];

/** Steps that build up to the last one, which is the only one that puts cover in force. */
export function Staircase({ items }: { items: readonly Item[] }) {
  return (
    <ol style={{ '--n': items.length } as React.CSSProperties} className="grid gap-1.5 lg:grid-cols-[repeat(var(--n),minmax(0,1fr))] lg:items-end">
      {items.map((i, n) => {
        const last = n === items.length - 1;
        return (
          <li key={i.title} style={{ '--h': `${17 + (n * 13) / (items.length - 1)}rem` } as React.CSSProperties}
            className={`p-6 lg:min-h-[var(--h)] lg:p-7 ${last ? rise[4] : rise[n + (items.length === 4 ? 1 : 0)]}`}>
            <h3 className="text-2xl leading-tight">{i.title}</h3>
            <p className={`mt-3 ${last ? '' : 'text-white/85'}`}>{i.text}</p>
          </li>
        );
      })}
    </ol>
  );
}
