'use client';

import { useId, useState } from 'react';

export const term = 'max-w-[20ch] text-[clamp(1.5rem,1.15rem+1.4vw,2.375rem)] font-[560] leading-[1.12] tracking-[-0.018em] [font-stretch:112%] lg:col-span-6';

/** A term that folds on phones and tablets, and always shows its explanation on wide screens. */
export function FoldingTerm({ title, text }: { title: string; text: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="grid gap-x-14 max-lg:border-b max-lg:border-mist lg:grid-cols-12">
      <dt className={`${term} max-lg:max-w-none`}>
        <span className="hidden lg:inline">{title}</span>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex min-h-16 w-full items-center justify-between gap-5 py-4 text-start lg:hidden">
          {title}
          <span aria-hidden="true" className={`relative size-4 shrink-0 before:absolute before:inset-x-0 before:top-[7px] before:h-0.5 before:bg-blue after:absolute after:inset-x-0 after:top-[7px] after:h-0.5 after:bg-blue after:transition-transform after:duration-300 ${open ? '' : 'after:rotate-90'}`} />
        </button>
      </dt>
      <dd id={id} className={`max-w-[52ch] text-lead text-slate max-lg:pb-6 lg:col-span-6 ${open ? '' : 'max-lg:hidden'}`}>{text}</dd>
    </div>
  );
}
