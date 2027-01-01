'use client';

import { useEffect, useRef, useState } from 'react';
import { motionOn } from './live/motion';

const DURATION = 1600;

/** Shares of a whole, each counting up beside a line that fills to the same point. */
export function ShareFigures({ lead, source, figures }: { lead: string; source?: string; figures: readonly { value: number; label: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  // Starts complete, so the figures are right before scripts load and wherever motion is off.
  const [progress, setProgress] = useState(1);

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
    }, { threshold: 0.5 });
    seen.observe(el);
    return () => { seen.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  return (
    <div ref={ref}>
      <p className="text-xl font-semibold leading-snug [font-stretch:108%] lg:text-2xl">{lead}</p>
      <dl className="mt-7 grid gap-x-8 gap-y-8 sm:grid-cols-3">
        {figures.map((f) => (
          <div key={f.label} className="flex flex-col">
            <dt className="order-last mt-4 text-lg leading-snug text-steel">{f.label}</dt>
            <dd>
              <span className="sr-only">{f.value}%</span>
              <span aria-hidden="true">
                <bdi dir="ltr" className="block text-[clamp(3.25rem,0.4rem+4.6vw,5.75rem)] font-[600] leading-[0.95] tracking-[-0.04em] tabular-nums [font-stretch:112%] rtl:text-right rtl:font-bold">{Math.round(f.value * progress)}%</bdi>
                <span className="mt-5 block h-1.5 bg-steel/30"><span className="block h-full bg-lime" style={{ width: `${f.value * progress}%` }} /></span>
              </span>
            </dd>
          </div>
        ))}
      </dl>
      {source && <p className="mt-7 text-sm text-steel">{source}</p>}
    </div>
  );
}
