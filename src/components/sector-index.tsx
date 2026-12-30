'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { FilmName } from './live/films';
import { Picture } from './picture';

type Entry = { href: string; name: string; summary: string; image: string; position?: string; film?: FilmName };

/** Every sector by name, at reading distance. Pointing at a name shows it. */
export function SectorIndex({ heading, sectors, id = 'sectors', className = '' }: { heading: string; id?: string; className?: string; sectors: readonly Entry[] }) {
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState<ReadonlySet<number>>(new Set([0]));
  const panel = useRef<HTMLDivElement>(null);
  // Get every picture and the opening of every film ready as the list comes near, so that pointing at a name plays it at once.
  useEffect(() => {
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      setSeen(new Set(sectors.map((_, i) => i)));
    }, { rootMargin: '300px' });
    if (panel.current) near.observe(panel.current);
    return () => near.disconnect();
  }, [sectors]);
  const show = (i: number) => { setActive(i); setSeen((s) => (s.has(i) ? s : new Set(s).add(i))); };

  return (
    <section id={id} className={`band ${className}`}>
      <div className="wrap grid gap-x-14 gap-y-12 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <h2 className="mb-10 text-section text-slate lg:mb-14">{heading}</h2>
          <ul>
            {sectors.map((s, i) => (
              <li key={s.href} className="max-lg:border-t max-lg:border-mist">
                <Link href={s.href} onPointerEnter={(e) => { if (e.pointerType === 'mouse') show(i); }} onFocus={() => show(i)}
                  className={`grid grid-cols-[minmax(0,1fr)_6rem] items-center gap-x-5 py-5 transition-colors duration-300 lg:block lg:py-2 ${i === active ? 'lg:text-blue' : 'lg:hover:text-blue'}`}>
                  <span className="min-w-0 wrap-anywhere">
                    <span className="block text-2xl font-[560] leading-tight tracking-tight [font-stretch:112%] lg:text-[clamp(2rem,3.45vw,3.5rem)] lg:leading-[1.08] lg:tracking-[-0.028em]">{s.name}</span>
                    <span className="mt-1.5 block text-base text-slate lg:sr-only">{s.summary}</span>
                  </span>
                  <span className="relative block aspect-square overflow-hidden bg-navy lg:hidden"><Picture src={s.image} position={s.position} sizes="11rem" quality={75} /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="hidden lg:col-span-5 lg:block">
          <div className="sticky top-28">
            <div ref={panel} className="relative aspect-4/5 max-h-[calc(100svh-15rem)] w-full overflow-hidden bg-navy">
              {sectors.map((s, i) => seen.has(i) && (
                <div key={s.href} className={`absolute inset-0 transition-opacity duration-500 ${i === active ? 'opacity-100' : 'opacity-0'}`}>
                  <Picture src={s.image} film={s.film} position={s.position} play={i === active} small sizes="70vw" quality={80} />
                </div>
              ))}
            </div>
            <p aria-hidden="true" className="mt-5 max-w-[46ch] text-lead text-slate">{sectors[active].summary}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
