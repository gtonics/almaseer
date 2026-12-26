'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { FilmName } from './live/films';
import { Picture } from './picture';
import type { Dictionary } from '@/i18n';

type Stage = { place: string; title: string; text: string; href: string; image: string; film?: FilmName };

/** One project followed across four films. The films hold still while the words scroll over them. */
export function ProjectJourney({ heading, body, stages, d }: { heading: string; body: string; stages: readonly Stage[]; d: Dictionary['home'] }) {
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const root = useRef<HTMLElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(items.current.indexOf(e.target as HTMLLIElement));
    }, { rootMargin: '-50% 0px -50% 0px' });
    items.current.forEach((el) => el && seen.observe(el));
    const approach = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); approach.disconnect(); } }, { rootMargin: '60% 0px' });
    if (root.current) approach.observe(root.current);
    return () => { seen.disconnect(); approach.disconnect(); };
  }, []);

  return (
    <section ref={root} id="project" className="on-dark relative isolate bg-midnight text-white">
      <div className="absolute inset-0 -z-10">
        <div className="sticky top-0 h-svh overflow-hidden">
          {stages.map((s, i) => (i === 0 || near) && (
            <div key={s.place} className={`absolute inset-0 transition-opacity ${i === active ? 'z-1 opacity-100 duration-1000' : 'opacity-0 delay-1000 duration-0'}`}>
              <Picture src={s.image} film={s.film} play={i === active} quality={80} sizes="max(100vw, 178vh)" loading="eager" />
            </div>
          ))}
          <div className="absolute inset-0 z-2 bg-linear-to-t from-midnight/90 via-midnight/70 to-midnight/45 lg:from-midnight/88 lg:via-midnight/60 lg:via-45% lg:to-transparent lg:to-85% lg:ltr:bg-linear-to-r lg:rtl:bg-linear-to-l" />
        </div>
      </div>

      <div className="wrap relative grid lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="flex min-h-[70svh] flex-col justify-end pb-[12svh] pt-32">
            <h2 className="max-w-[14ch] text-title">{heading}</h2>
            <p className="mt-6 max-w-[40ch] text-lead">{body}</p>
          </div>
          <ol>
            {stages.map((s, i) => (
              <li key={s.place} id={`stage-${i + 1}`} ref={(el) => { items.current[i] = el; }} className="flex min-h-svh scroll-mt-0 flex-col justify-center py-24">
                <h3 className="text-[clamp(3.25rem,1.5rem+7.6vw,8.5rem)] font-[560] leading-[0.95] tracking-[-0.035em]">{s.place}</h3>
                <p className="mt-8 text-2xl font-semibold leading-tight [font-stretch:112%] md:text-3xl">{s.title}</p>
                <p className="mt-3 max-w-[38ch] text-lead">{s.text}</p>
                <Link href={s.href} className="link-line mt-7 self-start text-lg font-semibold">{d.seeCover}<span className="sr-only">: {s.title}</span></Link>
              </li>
            ))}
          </ol>
        </div>
        <nav aria-label={d.stages} className="hidden lg:col-span-3 lg:col-start-10 lg:block">
          <ol className="sticky top-0 ms-auto flex h-svh w-44 flex-col justify-center">
            {stages.map((s, i) => (
              <li key={s.place}>
                <a href={`#stage-${i + 1}`} aria-current={i === active ? 'step' : undefined}
                  className={`block bg-midnight/80 px-5 py-3 text-lg font-semibold transition-colors duration-500 hover:text-white ${i === active ? 'bg-lime! text-midnight hover:text-midnight' : 'text-white/85'}`}>
                  {s.place}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
