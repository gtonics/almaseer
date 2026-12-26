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

/** Years on both sides of a line that grows downwards as each one arrives. Without scripts, everything is simply shown. */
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
        <ol ref={list} className="mt-8">
          {items.map((m) => (
            <li key={m.title} className="history-row group relative grid items-center gap-y-3 py-6 ps-8 md:grid-cols-2 md:min-h-31 md:py-2.5 md:ps-0">
              <h3 className="text-[clamp(4rem,2.6rem+3.6vw,6.25rem)] font-[560] leading-none tracking-normal md:pe-[clamp(2rem,5vw,5rem)] md:text-end md:group-even:order-2 md:group-even:pe-0 md:group-even:ps-[clamp(2rem,5vw,5rem)] md:group-even:text-start group-last:text-blue"><RollingYear year={m.title} /></h3>
              <p className="history-text max-w-[34ch] text-lead text-slate md:ps-[clamp(2rem,5vw,5rem)] md:group-even:justify-self-end md:group-even:pe-[clamp(2rem,5vw,5rem)] md:group-even:ps-0 md:group-even:text-end">{m.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
