'use client';

import { useEffect, useRef, useState } from 'react';
import { MarketMap } from './live/market-map';
import { motionOn } from './live/motion';
import type { Dictionary } from '@/i18n';

type Layer = { title: string; text: string };

/** Where each layer starts and ends on the scale of the slider, from the bottom up. */
const bands = [[0, 18], [18, 60], [60, 100]] as const;
const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * One loss, growing. It fills the client's deductible, then the primary policy, then the excess policy, and the
 * reinsurance routes light up as soon as a policy responds. Expects four layers in this order: reinsurance, excess,
 * primary, deductible.
 */
export function CoverLayers({ layers, d, map }: { layers: readonly Layer[]; d: Dictionary['layers']; map: Dictionary['map'] }) {
  const [loss, setLoss] = useState(44);
  const root = useRef<HTMLDivElement>(null);
  const stop = useRef(() => {});

  // The loss grows once by itself when the section comes into view, and gives way to the visitor at the first touch.
  useEffect(() => {
    const el = root.current;
    if (!el || !motionOn()) return;
    let frame = 0;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      let start = 0;
      const tick = (now: number) => {
        start ||= now;
        const p = Math.min(1, (now - start) / 4200);
        setLoss(Math.round(84 * (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2)));
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    seen.observe(el);
    stop.current = () => { seen.disconnect(); cancelAnimationFrame(frame); };
    return () => stop.current();
  }, []);

  const [reinsurance, excess, primary, deductible] = layers;
  if (!deductible) return null;
  const set = (n: number) => { stop.current(); setLoss(n); };
  const active = loss <= bands[0][1] ? 0 : loss <= bands[1][1] ? 1 : 2;
  const backed = active > 0;
  const rows = [deductible, primary, excess].map((l, i) => ({ ...l, i, fill: clamp((loss - bands[i][0]) / (bands[i][1] - bands[i][0])) })).reverse();

  return (
    <div ref={root} className="grid gap-x-16 gap-y-16 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <label htmlFor="loss-size" className="block text-xl font-semibold [font-stretch:108%]">{d.question}</label>
        <input id="loss-size" type="range" min={2} max={100} value={Math.max(2, loss)} aria-valuetext={d.states[active]} onChange={(e) => set(Number(e.target.value))}
          style={{ '--at': `${loss}%` } as React.CSSProperties} className="loss-range mt-4 block w-full" />
        <div aria-hidden="true" className="mt-1 flex justify-between text-steel"><span>{d.small}</span><span>{d.large}</span></div>
        {/* On a phone the answer sits under the slider. Screen readers get it once, from the other column. */}
        <p aria-hidden="true" className="mt-7 min-h-[2.4em] text-2xl font-[560] leading-tight tracking-tight [font-stretch:110%] lg:hidden">{d.states[active]}</p>

        <ol reversed className="mt-9">
          {rows.map((l) => {
            const on = l.i === active, reached = l.fill > 0;
            return (
              <li key={l.title} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-6 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-x-9">
                {/* One continuous column of loss, rising through the layers. */}
                <span aria-hidden="true" className={`relative overflow-hidden bg-navy ${l.i === 2 ? '' : 'border-t-4 border-midnight'}`}>
                  <span className="absolute inset-0 origin-bottom bg-lime" style={{ transform: `scaleY(${l.fill})` }} />
                </span>
                <button type="button" aria-pressed={on} onClick={() => set(Math.round((bands[l.i][0] + bands[l.i][1]) / 2))}
                  className={`block text-start transition-opacity duration-500 ${l.i === 2 ? 'pb-9' : l.i === 1 ? 'py-9' : 'pt-9'} ${on ? '' : reached ? 'opacity-80 hover:opacity-100' : 'opacity-65 hover:opacity-100'}`}>
                  <span className={`block text-[clamp(1.625rem,1.2rem+1.6vw,2.625rem)] font-[560] leading-[1.06] tracking-[-0.02em] transition-colors duration-500 [font-stretch:112%] ${on ? 'text-lime' : 'text-white'}`}>{l.title}</span>
                  <span className="mt-2.5 block max-w-[46ch] text-white">{l.text}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="flex flex-col lg:col-span-6">
        <p aria-live="polite" className="max-lg:sr-only min-h-[3.6em] max-w-[24ch] text-balance text-[clamp(1.5rem,1.15rem+1.4vw,2.25rem)] font-[560] leading-[1.18] tracking-[-0.018em] [font-stretch:110%]">{d.states[active]}</p>
        <div className={`transition-opacity lg:my-8 duration-700 lg:-me-[min(4vw,4rem)] ${backed ? '' : 'opacity-45'}`}><MarketMap label={map.label} cities={map.cities} strong={backed} className="max-w-none" /></div>
        <div className="mt-auto max-w-[52ch]">
          <h3 className={`text-2xl transition-colors duration-500 ${backed ? 'text-lime' : ''}`}>{reinsurance.title}</h3>
          <p className="mt-2.5 text-white">{reinsurance.text}</p>
          <p className="mt-6 text-steel">{d.note}</p>
        </div>
      </div>
    </div>
  );
}
