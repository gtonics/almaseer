'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { baghdad, firstRowShifted, iraq } from './live/iraq';
import { LiveField } from './live/live-field';
import { motionOn } from './live/motion';
import type { Dictionary } from '@/i18n';

const STEP = 10;
const ROW = STEP * 0.866;
const DURATION = 1800;

/** The whole market as a dot map of Iraq, with this company's share lit outward from Baghdad. */
export function MarketShare({ share, heading, text, source, d }: { share: number; heading: string; text: string; source: string; d: Dictionary['market'] }) {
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
    <section ref={ref} id="market-share" className="on-dark band relative isolate overflow-clip bg-midnight text-white">
      <LiveField />
      <div className="wrap grid items-center gap-x-12 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2>
            <span className="sr-only">{format(share)} </span>
            <span aria-hidden="true" className="block text-[clamp(4.5rem,2.5rem+9vw,10rem)] leading-[0.92] tracking-[-0.045em] tabular-nums">{format(share * progress)}</span>
            <span className="mt-4 block text-title">{heading}</span>
          </h2>
          <p className="mt-7 max-w-[52ch] text-lead text-steel">{text}</p>
          <p className="mt-8 text-sm text-steel">{source}</p>
        </div>
        <figure className="lg:col-span-5 lg:col-start-8">
          <svg viewBox={`-6 -6 ${width + 12} ${height + 12}`} role="img" aria-label={`${d.label} ${format(share)}.`} className="mx-auto block w-full max-w-md lg:max-w-none">
            {dots.map((p, i) => <circle key={`${p.x}-${p.y}`} cx={p.x} cy={p.y} r={i < shown ? 3.9 : 2.6} className={`transition-[fill,r] duration-300 ${i < shown ? 'fill-lime' : 'fill-steel/45'}`} />)}
            <circle cx={centre.x} cy={centre.y} r="8" fill="none" strokeWidth="0.8" className="ping-slow stroke-lime opacity-0" />
          </svg>
          <figcaption className="mt-7">
            <ul className="flex flex-wrap gap-x-7 gap-y-2 font-medium">
              <li className="flex items-center gap-2.5"><span aria-hidden="true" className="size-3 rounded-full bg-lime" /><span>{d.ours} <bdi dir="ltr">{format(share)}</bdi></span></li>
              <li className="flex items-center gap-2.5"><span aria-hidden="true" className="size-3 rounded-full bg-steel/60" /><span>{d.rest} <bdi dir="ltr">{format(100 - share)}</bdi></span></li>
            </ul>
            <p className="mt-3 max-w-[48ch] text-sm text-steel">{d.note}</p>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
