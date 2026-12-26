'use client';

import { useState } from 'react';
import { MarketMap } from './live/market-map';

type Layer = { title: string; text: string };

/**
 * How a large risk is shared. Expects four layers in this order: reinsurance, excess, primary, deductible.
 * Reinsurance stands behind the policy layers rather than above them, so it is drawn beside them.
 */
export function CoverLayers({ layers, label, mapLabel }: { layers: readonly Layer[]; label: string; mapLabel: string }) {
  const [active, setActive] = useState(2);
  const [re, excess, primary, deductible] = layers;
  if (!deductible) return null;

  const block = (l: Layer, i: number, place: string, idle: string) => (
    <button type="button" aria-pressed={active === i} onClick={() => setActive(i)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setActive(i); }}
      className={`flex items-end wrap-anywhere p-4 text-start text-base font-semibold leading-tight transition-colors duration-300 sm:p-5 sm:text-lg ${place} ${active === i ? 'bg-lime text-midnight' : idle}`}>
      {l.title}
    </button>
  );

  return (
    <div className="grid items-start gap-x-12 gap-y-8 lg:grid-cols-12">
      <div role="group" aria-label={label} className="grid h-[24rem] grid-cols-[minmax(0,3fr)_minmax(0,2fr)] grid-rows-[5fr_4fr_1.6fr] gap-1.5 sm:h-[28rem] lg:col-span-7">
        {block(excess, 1, 'col-start-1 row-start-1', 'bg-blue text-white hover:bg-blue-deep')}
        {block(primary, 2, 'col-start-1 row-start-2', 'bg-blue text-white hover:bg-blue-deep')}
        {block(deductible, 3, 'col-start-1 row-start-3', 'border border-steel/50 text-white')}
        {block(re, 0, 'col-start-2 row-span-2 row-start-1', 'border border-steel/50 bg-navy text-white')}
      </div>
      <div className="flex h-full flex-col justify-between gap-8 border-t-[3px] border-lime pt-5 lg:col-span-5">
        <div aria-live="polite" className="lg:min-h-36">
        <p className="text-2xl font-semibold leading-tight tracking-tight [font-stretch:112%]">{layers[active].title}</p>
        <p className="mt-3 max-w-[48ch] text-lead text-steel">{layers[active].text}</p>
        </div>
        <MarketMap label={mapLabel} strong={active === 0} />
      </div>
    </div>
  );
}
