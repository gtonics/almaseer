'use client';

import { useId } from 'react';

export function SearchField({ label, placeholder, clear, value, onChange }: {
  label: string; placeholder: string; clear: string; value: string; onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <div role="search">
      <label htmlFor={id} className="mb-2 block font-semibold">{label}</label>
      <div className="relative max-w-3xl">
        <svg aria-hidden="true" viewBox="0 0 20 20" className="absolute start-5 top-1/2 size-5 -translate-y-1/2 text-slate"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m13 13 5 5" stroke="currentColor" strokeWidth="2" /></svg>
        <input id={id} type="text" inputMode="search" autoComplete="off" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)}
          className="h-16 w-full border border-slate/60 bg-white pe-24 ps-13 text-lg placeholder:text-slate focus:border-blue" />
        {value && <button type="button" onClick={() => onChange('')} className="absolute end-2 top-2 h-12 px-4 font-semibold text-blue"><span aria-hidden="true">Clear</span><span className="sr-only">{clear}</span></button>}
      </div>
    </div>
  );
}
