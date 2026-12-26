'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { FilmName } from './live/films';
import { Picture } from './picture';

type Cover = { title: string; text: string; extension: boolean; image: string; film?: FilmName };

/** Each cover opens beside a picture of the work it protects. On a phone the picture sits inside the open cover. */
export function CoverExplorer({ covers, d }: { covers: readonly Cover[]; d: { covers: string; mainCovers: string; extensions: string } }) {
  const [active, setActive] = useState(0);
  const groups = [
    { label: d.mainCovers, items: covers.map((c, i) => ({ ...c, i })).filter((c) => !c.extension) },
    { label: d.extensions, items: covers.map((c, i) => ({ ...c, i })).filter((c) => c.extension) },
  ].filter((g) => g.items.length > 0);
  return (
    <section id="covers" className="band">
      <div className="wrap grid gap-x-14 lg:grid-cols-12 xl:gap-x-20">
        <div className="lg:col-span-6">
          <h2 className="text-title">{d.covers}</h2>
          {groups.map((g) => (
            <div key={g.label} className="mt-10 lg:mt-12">
              {groups.length > 1 && <h3 className="mb-3 text-lg text-leaf">{g.label}</h3>}
              <div className="border-t border-mist">
                {g.items.map((c) => (
                  <details key={c.title} name="covers" open={c.i === active} className="group border-b border-mist"
                    onToggle={(e) => { if (e.currentTarget.open) setActive(c.i); }}>
                    <summary className="flex min-h-18 items-center justify-between gap-6 py-4 text-[clamp(1.25rem,1.1rem+0.6vw,1.625rem)] font-semibold leading-tight tracking-[-0.01em] text-balance transition-colors [font-stretch:108%] hover:text-blue group-open:text-blue">
                      {c.title}
                      <span aria-hidden="true" className="relative size-4 shrink-0 before:absolute before:inset-x-0 before:top-[7px] before:h-0.5 before:bg-blue after:absolute after:inset-x-0 after:top-[7px] after:h-0.5 after:rotate-90 after:bg-blue after:transition-transform after:duration-300 group-open:after:rotate-0" />
                    </summary>
                    <p className="max-w-[54ch] pb-7 text-lead text-slate">{c.text}</p>
                    <div className="relative mb-7 aspect-3/2 overflow-hidden bg-navy lg:hidden">
                      <Picture src={c.image} film={c.film} sizes="(min-width: 64rem) 1px, 100vw" quality={75} play={c.i === active} />
                    </div>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div aria-hidden="true" className="hidden lg:col-span-6 lg:block">
          <div className="sticky top-32 h-[min(46rem,calc(100svh-11rem))] min-h-110 overflow-hidden bg-navy">
            {covers.map((c, i) => (
              <div key={c.title} className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${i === active ? 'opacity-100' : 'opacity-0'}`}>
                <Picture src={c.image} film={c.film} sizes="(min-width: 64rem) 75vw, 1px" quality={75} play={i === active} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Who the cover is for: a film of the people on one side, the list on the other. */
export function AudiencePanel({ lead, audiences, image, film, d }: {
  lead: string; audiences: readonly string[]; image: string; film?: FilmName; d: { who: string; whoElse: string; discuss: string };
}) {
  return (
    <section id="who" className="grid bg-offwhite lg:grid-cols-2">
      <div className="on-dark relative isolate flex min-h-[26rem] flex-col justify-end overflow-hidden bg-midnight text-white lg:min-h-[44rem]">
        <div className="absolute inset-0 -z-20"><Picture src={image} film={film} sizes="(min-width: 64rem) 80vw, 180vw" quality={80} /></div>
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-midnight from-0% via-midnight/66 via-36% to-midnight/0 to-72%" />
        <div className="px-[clamp(1.25rem,4vw,4rem)] py-10 lg:ps-[max(clamp(1.25rem,4vw,4rem),calc((100vw-88rem)/2+4rem))] lg:pe-14 lg:pb-16">
          <h2 className="text-title">{d.who}</h2>
          <p className="mt-5 max-w-[42ch] text-lead">{lead}</p>
        </div>
      </div>
      <div className="flex flex-col justify-center px-[clamp(1.25rem,4vw,4rem)] py-12 lg:px-16 lg:py-20 xl:px-20">
        <ul className="border-t border-ink/15">
          {audiences.map((a) => (
            <li key={a} className="flex items-center gap-5 border-b border-ink/15 py-5 text-[clamp(1.125rem,1rem+0.6vw,1.5rem)] font-semibold leading-snug [font-stretch:106%] lg:py-6">
              <svg aria-hidden="true" viewBox="0 0 16 12" className="w-5 shrink-0 text-leaf"><path d="m1 6 5 5L15 1" fill="none" stroke="currentColor" strokeWidth="2.25" /></svg>
              {a}
            </li>
          ))}
        </ul>
        <p className="mt-8 text-slate">{d.whoElse} <Link href="#inquiry" className="link-line font-semibold text-blue">{d.discuss}</Link></p>
      </div>
    </section>
  );
}
