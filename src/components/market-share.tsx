'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { baghdad, firstRowShifted, iraq } from './live/iraq';
import { motionOn } from './live/motion';
import type { Dictionary } from '@/i18n';

const STEP = 10;
const ROW = STEP * 0.866;
const DURATION = 1800;

/** The whole market as a dot map of Iraq, with this company's share lit outward from Baghdad. */
export function MarketShare({ share, heading, text, source, d, children }: { share: number; heading: string; text: string; source: string; d: Dictionary['market']; children?: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  // Starts complete, so the figure is right before scripts load and wherever motion is off.
  const [progress, setProgress] = useState(1);

  const { dots, lit, width, height, centre } = useMemo(() => {
    const cx = baghdad.x * STEP, cy = baghdad.y * ROW;
    const all = iraq.flatMap((row, r) =>
      [...row].flatMap((c, i) => {
        if (c !== '#') return [];
        const x = (i + ((r % 2 === 1) !== firstRowShifted ? 0.5 : 0)) * STEP, y = r * ROW;
        return [{ x, y, away: Math.hypot(x - cx, y - cy) }];
      }),
    ).sort((a, b) => a.away - b.away);
    return {
      dots: all, lit: Math.round((all.length * share) / 100), centre: { x: cx, y: cy },
      width: Math.max(...all.map((p) => p.x)), height: Math.max(...all.map((p) => p.y)),
    };
  }, [share]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !motionOn()) return;
    let frame = 0;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      let start = 0;
      const tick = (now: number) => {
        start ||= now;
        const p = Math.min(1, (now - start) / DURATION);
        setProgress(1 - (1 - p) ** 3);
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.35 });
    seen.observe(el);
    return () => { seen.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  const shown = Math.round(lit * progress);
  const format = (n: number) => `${n.toFixed(2)}%`;

  return (
    <section ref={ref} id="market-share" className="overflow-clip bg-lime text-midnight [&_:focus-visible]:outline-midnight">
      <div className="wrap grid gap-x-12 gap-y-14 py-16 md:py-24 lg:grid-cols-12 lg:items-end">
        <h2 className="lg:col-span-12">
          <span className="sr-only">{format(share)} </span>
          <span aria-hidden="true" className="-ms-[0.05em] block whitespace-nowrap text-[min(27.5vw,27rem)] leading-[0.8] tracking-[-0.06em] tabular-nums">{format(share)}</span>
          <span className="mt-[0.7em] block text-title">{heading}</span>
        </h2>
        <div className="lg:col-span-6">
          <p className="max-w-[44ch] text-lead">{text}</p>
          <p className="mt-6 max-w-[60ch]">{source}</p>
          <div className="mt-8">{children}</div>
        </div>
        <figure className="grid items-end gap-x-8 gap-y-7 sm:grid-cols-[1fr_12rem] lg:col-span-6">
          <svg viewBox={`-6 -6 ${width + 12} ${height + 12}`} role="img" aria-label={`${d.label} ${format(share)}.`} className="block w-full max-w-md">
            {dots.map((p, i) => <circle key={`${p.x}-${p.y}`} cx={p.x} cy={p.y} r={i < shown ? 4.4 : 2.5} className={`transition-[fill,r] duration-300 ${i < shown ? 'fill-midnight' : 'fill-midnight/32'}`} />)}
            <circle cx={centre.x} cy={centre.y} r="8" fill="none" strokeWidth="0.8" className="ping-slow stroke-midnight opacity-0" />
          </svg>
          <figcaption>
            <ul className="space-y-1.5 font-semibold">
              <li className="flex items-center gap-2.5"><span aria-hidden="true" className="size-3.5 shrink-0 rounded-full bg-midnight" />{d.ours} {format(share)}</li>
              <li className="flex items-center gap-2.5"><span aria-hidden="true" className="mx-0.5 size-2.5 shrink-0 rounded-full bg-midnight/40" />{d.rest} {format(100 - share)}</li>
            </ul>
            <p className="mt-3 text-base">{d.note}</p>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
