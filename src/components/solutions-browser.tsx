'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Picture } from './picture';
import { SearchField } from './search-field';
import type { Dictionary } from '@/i18n';
import type { FilmName } from './live/films';
import { matches } from '@/lib/search';

type Entry = { slug: string; href: string; name: string; summary: string; image: string; position: string; film?: FilmName; text: string };

/** With every sector shown, Energy leads at full width. Wide and narrow frames alternate after it. */
const wall = ['lg:col-span-12', 'lg:col-span-7', 'lg:col-span-5', 'lg:col-span-5', 'lg:col-span-7', 'lg:col-span-4', 'lg:col-span-4', 'lg:col-span-4'];
const wide = (i: number, count: number) => (i % 2 === Math.floor(i / 2) % 2 ? 'lg:col-span-7' : 'lg:col-span-5') + (i === count - 1 && count % 2 ? ' lg:!col-span-12' : '');

export function SolutionsBrowser({ entries, d }: { entries: Entry[]; d: Dictionary['search'] }) {
  const [q, setQuery] = useState('');
  const found = entries.filter((e) => matches(q, `${e.name} ${e.summary} ${e.text}`));
  return (
    <>
      <div className="wrap">
        <SearchField label={d.label} placeholder={d.placeholder} clear={d.clear} value={q} onChange={setQuery} />
        <p role="status" className="mt-4 text-slate">{found.length ? `${found.length} solution${found.length === 1 ? '' : 's'}` : d.none}</p>
      </div>
      <ul className="mt-10 grid gap-1.5 px-1.5 lg:grid-cols-12">
        {found.map((e, i) => (
          <li key={e.slug} className={found.length === wall.length ? wall[i] : wide(i, found.length)}>
            <Link href={e.href} className={`on-dark group relative isolate flex ${i === 0 && found.length === wall.length ? 'h-[clamp(22rem,46vw,42rem)]' : 'h-[clamp(17rem,34vw,31rem)]'} flex-col justify-end overflow-hidden bg-midnight p-5 text-white focus-visible:-outline-offset-4 sm:p-8`}>
              <span className="absolute inset-0 -z-20 transition-[scale] duration-1000 ease-out group-hover:scale-[1.04]"><Picture src={e.image} film={e.film} position={e.position} sizes={i === 0 ? '(min-width: 1024px) 100vw, 150vw' : '(min-width: 1024px) max(58vw, 56rem), 120vw'} quality={80} /></span>
              <span className="absolute inset-0 -z-10 bg-linear-to-t from-midnight/95 via-midnight/70 via-50% to-transparent" />
              <span className={`max-w-[16ch] ${i === 0 && found.length === wall.length ? 'text-[clamp(2.25rem,1rem+5vw,5.5rem)]' : 'text-[clamp(1.75rem,1.2rem+2.1vw,3.25rem)]'} font-[560] leading-[1.03] tracking-[-0.025em] [font-stretch:112%]`}>{e.name}</span>
              <span className="mt-3 max-w-[48ch] text-white/90">{e.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
