'use client';

import { useEffect, useRef } from 'react';

type Milestone = { title: string; text: string };

const digits = Array.from({ length: 10 }, (_, n) => n);

/** The digits roll to the year like a counter. Anything that is not a digit is shown as it is. */
function RollingYear({ year }: { year: string }) {
  return (
    <>
      <span className="sr-only">{year}</span>
      <span aria-hidden="true" className="year">
        {[...year].map((c, i) => /\d/.test(c)
          ? <span key={i} style={{ '--n': c, '--d': i } as React.CSSProperties}><b>{digits.map((n) => <i key={n}>{n}</i>)}</b></span>
          : <span key={i}>{c}</span>)}
      </span>
    </>
  );
}

/** Years along a line that grows as each one arrives: across the page on a desktop, downwards on smaller screens. Without scripts, everything is simply shown. */
export function HistoryTimeline({ heading, items }: { heading: string; items: readonly Milestone[] }) {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const rows = [...(list.current?.children ?? [])] as HTMLElement[];
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const waiting = rows.filter((r) => r.getBoundingClientRect().top > innerHeight * 0.9);
    waiting.forEach((r) => r.classList.add('is-waiting'));
    let next = 0;
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        seen.unobserve(e.target);
        // Rows that appear together still arrive one after the other.
        const now = performance.now();
        next = Math.max(now, next + 380);
        setTimeout(() => e.target.classList.remove('is-waiting'), next - now);
      }
    }, { threshold: 0.15 });
    waiting.forEach((r) => seen.observe(r));
    return () => { seen.disconnect(); rows.forEach((r) => r.classList.remove('is-waiting')); };
  }, []);
  return (
    <section id="history" className="bg-white pb-[clamp(4.5rem,3rem+6vw,8.5rem)] pt-6">
      <div className="wrap">
        <h2 className="text-title">{heading}</h2>
        <ol ref={list} className="mt-8 lg:mt-16 lg:grid lg:grid-cols-5">
          {items.map((m) => (
            <li key={m.title} className="history-row group relative grid items-center gap-y-3 py-6 ps-8 lg:block lg:p-0 md:max-lg:grid-cols-2 md:max-lg:min-h-31 md:max-lg:py-2.5 md:max-lg:ps-0">
              <h3 className="text-[clamp(4rem,2.6rem+3.6vw,6.25rem)] lg:text-(length:--year) font-[560] leading-none tracking-normal md:max-lg:pe-[clamp(2rem,5vw,5rem)] md:max-lg:text-end md:max-lg:group-even:order-2 md:max-lg:group-even:pe-0 md:max-lg:group-even:ps-[clamp(2rem,5vw,5rem)] md:max-lg:group-even:text-start group-last:text-blue"><RollingYear year={m.title} /></h3>
              <p className="history-text max-w-[34ch] text-lead text-slate lg:mt-12 lg:text-wrap lg:pe-7 lg:text-[clamp(1.0625rem,0.9rem+0.35vw,1.25rem)] md:max-lg:ps-[clamp(2rem,5vw,5rem)] md:max-lg:group-even:justify-self-end md:max-lg:group-even:pe-[clamp(2rem,5vw,5rem)] md:max-lg:group-even:ps-0 md:max-lg:group-even:text-end">{m.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
