'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Dictionary } from '@/i18n';

type Clause = { text: string; phrase: string; meaning: string; cover: string; href: string | null };

/** A page of a contract. Choosing a clause marks its words and says what they ask of you. */
export function ContractReader({ clauses, note, d }: { clauses: readonly Clause[]; note: string; d: Dictionary['home'] }) {
  const [active, setActive] = useState(0);

  const answer = (c: Clause) => (
    <>
      <p className="text-xl leading-snug md:text-2xl md:leading-snug">{c.meaning}</p>
      <p className="mt-6 text-slate">{d.answered}</p>
      <p className="mt-1 text-xl font-semibold leading-snug [font-stretch:112%]">{c.cover}</p>
      {c.href && <Link href={c.href} className="link-line mt-5 inline-block font-semibold text-blue">{d.seeCover}</Link>}
    </>
  );

  return (
    <div className="grid items-start gap-x-14 gap-y-10 lg:grid-cols-12">
      <div className="bg-white px-5 py-8 shadow-[0_1px_2px_rgb(7_26_51/0.08),0_24px_60px_-24px_rgb(7_26_51/0.28)] sm:px-10 sm:py-12 lg:col-span-7">
        <p className="mb-6 text-lg font-semibold [font-stretch:112%]">{d.sampleTitle}</p>
        <ol aria-label={d.clauses}>
          {clauses.map((c, i) => {
            const on = i === active;
            const [before, after] = c.text.split(c.phrase);
            return (
              <li key={c.phrase} className="border-t border-mist">
                <button type="button" aria-expanded={on} aria-controls={`clause-${i} clause-panel`} onClick={() => setActive(i)}
                  className={`block w-full py-5 text-start text-lg leading-relaxed transition-colors duration-300 sm:text-xl sm:leading-relaxed ${on ? 'text-ink' : 'text-slate hover:text-ink'}`}>
                  {before}
                  <span className={`box-decoration-clone bg-[linear-gradient(var(--color-lime),var(--color-lime))] bg-no-repeat px-[0.12em] font-semibold text-ink transition-[background-size] duration-500 ease-out ${on ? 'bg-[length:100%_100%]' : 'bg-[length:100%_2px] bg-bottom'}`}>{c.phrase}</span>
                  {after}
                </button>
                {/* On a phone the answer opens under its clause. */}
                <div id={`clause-${i}`} hidden={!on} className="pb-8 ps-5 lg:hidden">{answer(c)}</div>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="hidden lg:sticky lg:top-32 lg:col-span-5 lg:block lg:pt-12">
        <div id="clause-panel" aria-live="polite" className="min-h-80">{answer(clauses[active])}</div>
        <p className="max-w-[44ch] text-slate">{note}</p>
      </div>
      <p className="text-slate lg:hidden">{note}</p>
    </div>
  );
}
