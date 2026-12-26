'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Locale } from '@/i18n/config';

type Language = { locale: Locale; href: string; name: string; tag: string };

/** A globe that opens the list of languages. Each one leads to the same page, or to its homepage if the page is not translated. */
export function LanguagePicker({ languages, current, label, light, onOpen, className = '' }: {
  languages: readonly Language[]; current: Locale; label: string; light: boolean; onOpen: () => void; className?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open]);

  const name = languages.find((l) => l.locale === current)?.name;
  return (
    <div ref={root} className={`relative ${className}`} onBlur={(e) => { if (e.relatedTarget && !root.current?.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <button ref={button} type="button" aria-expanded={open} aria-controls="language-menu" title={label}
        onClick={() => { if (!open) onOpen(); setOpen(!open); }}
        className={`flex size-11 items-center justify-center transition-colors ${open ? 'bg-white text-blue' : light ? 'hover:text-blue' : 'hover:bg-white/15'}`}>
        <span className="sr-only">{label}: {name}</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="w-6" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="12" cy="12" r="9.2" /><ellipse cx="12" cy="12" rx="4.1" ry="9.2" /><path d="M3.6 8.7h16.8M3.6 15.3h16.8" />
        </svg>
      </button>
      <ul id="language-menu" hidden={!open} className="absolute end-0 top-full z-10 mt-2 w-48 bg-white py-2 text-ink shadow-[0_20px_44px_-16px_rgb(7_26_51/0.5)]">
        {languages.map((l) => (
          <li key={l.locale}>
            <Link href={l.href} lang={l.tag} hrefLang={l.tag} aria-current={l.locale === current ? 'true' : undefined} onClick={() => setOpen(false)}
              className={`flex min-h-12 items-center justify-between gap-4 px-5 text-base font-semibold transition-colors hover:bg-offwhite focus-visible:-outline-offset-3 ${l.locale === current ? 'text-blue' : ''}`}>
              <bdi>{l.name}</bdi>
              {l.locale === current && <svg aria-hidden="true" viewBox="0 0 14 11" className="w-3.5" fill="none" stroke="currentColor" strokeWidth="2"><path d="m1 5.5 4 4 8-8" /></svg>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
