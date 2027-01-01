'use client';

import { useState } from 'react';

/** What a local contract needs, against what a global policy brings. The switch closes the gap. */
export function GapDiagram({ needs, global, gap, local, without, withLocal, note, group }: {
  needs: string; global: string; gap: string; local: string; without: string; withLocal: string; note: string; group: string;
}) {
  const [closed, setClosed] = useState(true);
  return (
    <figure>
      <div role="group" aria-label={group} className="mb-8 flex gap-1.5">
        {[[without, false], [withLocal, true]].map(([text, value]) => (
          <button key={String(value)} type="button" aria-pressed={closed === value} onClick={() => setClosed(value as boolean)}
            className={`min-h-12 flex-1 px-3 py-2 text-center text-base font-semibold leading-snug sm:flex-none sm:px-5 transition-colors ${closed === value ? 'bg-ink text-white' : 'bg-white text-ink hover:bg-mist'}`}>{text as string}</button>
        ))}
      </div>
      <div className="space-y-1.5 text-lg font-semibold leading-snug sm:text-xl">
        <p className="flex min-h-28 items-end bg-ink p-4 text-white sm:min-h-36 sm:p-6">{needs}</p>
        <div className="grid grid-cols-[3fr_2fr] gap-1.5">
          <p className="flex min-h-36 items-end bg-blue p-4 text-white sm:min-h-52 sm:p-6">{global}</p>
          <div aria-live="polite" className="relative isolate flex min-h-36 items-end overflow-hidden p-4 sm:min-h-52 sm:p-6">
            <span aria-hidden="true" className={`absolute inset-0 -z-10 border-2 border-dashed border-alert/60 transition-opacity duration-500 ${closed ? 'opacity-0' : ''}`} />
            <span aria-hidden="true" className={`absolute inset-0 -z-10 bg-lime transition-[translate] duration-700 ease-out ${closed ? 'translate-y-0' : 'translate-y-[102%]'}`} />
            <p className={closed ? 'text-midnight' : 'text-alert'}>{closed ? local : gap}</p>
          </div>
        </div>
      </div>
      <figcaption className="mt-5 text-slate">{note}</figcaption>
    </figure>
  );
}
