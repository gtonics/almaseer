'use client';

import { useState } from 'react';

type Item = { title: string; text: string };
const total = 160;
/** A fixed scatter, so the same dots always go to the same place. */
const order = Array.from({ length: total }, (_, i) => (i * 61 + 17) % total);
const [avoided, reduced, funded] = [36, 84, 122];

/** Four ways to deal with a risk, shown as 160 losses that each choice removes, shrinks, pays for or passes on. */
export function RiskField({ items, note, label }: { items: readonly Item[]; note: string; label: string }) {
  const [step, setStep] = useState(0);
  const dot = (i: number) => {
    const n = order[i];
    if (n < avoided) return 'scale-100 bg-transparent shadow-[inset_0_0_0_1.5px_var(--color-steel)] opacity-45';
    if (n < reduced) return step >= 1 ? 'scale-40 bg-white' : 'bg-white';
    if (n < funded) return step >= 2 ? 'bg-[#5b9bf0]' : 'bg-white';
    return step >= 3 ? 'scale-115 bg-lime' : 'bg-white';
  };
  return (
    <div className="grid items-center gap-x-14 gap-y-12 lg:grid-cols-12">
      <ol className="space-y-1.5 lg:col-span-5">
        {items.map((i, n) => (
          <li key={i.title}>
            <button type="button" aria-pressed={step === n} onClick={() => setStep(n)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setStep(n); }}
              className={`block w-full p-5 text-start transition-colors duration-300 lg:p-6 ${step === n ? (n === 3 ? 'bg-lime text-midnight' : 'bg-blue') : 'bg-navy/70 hover:bg-navy'}`}>
              <span className="block text-2xl font-semibold leading-tight [font-stretch:112%]">{i.title}</span>
              <span className={`mt-1.5 block ${step === n && n === 3 ? '' : 'text-white/85'}`}>{i.text}</span>
            </button>
          </li>
        ))}
      </ol>
      <figure className="max-lg:order-first lg:col-span-7">
        <div role="img" aria-label={label} className="grid grid-cols-10 gap-[clamp(0.4rem,1.1vw,1rem)] sm:grid-cols-16">
          {order.map((_, i) => <span key={i} style={{ transitionDelay: `${(order[i] % 40) * 7}ms` }} className={`aspect-square rounded-full transition-[scale,background-color,opacity] duration-500 ${i >= 100 ? 'max-sm:hidden' : ''} ${dot(i)}`} />)}
        </div>
        <figcaption className="mt-7 text-steel">{note}</figcaption>
      </figure>
    </div>
  );
}
