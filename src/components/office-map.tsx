'use client';

import { useState } from 'react';
import { baghdad, firstRowShifted, iraq } from './live/iraq';
import type { Dictionary } from '@/i18n';

const STEP = 10;
const ROW = STEP * 0.866;
const dots = iraq.flatMap((row, r) => [...row].flatMap((c, i) => (c === '#' ? [{ x: (i + ((r % 2 === 1) !== firstRowShifted ? 0.5 : 0)) * STEP, y: r * ROW }] : [])));
const size = { w: Math.max(...dots.map((p) => p.x)), h: Math.max(...dots.map((p) => p.y)) };
const pin = { x: baghdad.x * STEP, y: baghdad.y * ROW };

/** Google Maps sets cookies and is heavy, so it loads only when asked for. */
export function OfficeMap({ latitude, longitude, mapsUrl, address, d }: {
  latitude: string; longitude: string; mapsUrl: string | null; address: readonly string[]; d: Dictionary['contact'];
}) {
  const [shown, setShown] = useState(false);
  return (
    <section id="office" className="on-dark grid bg-navy text-white lg:grid-cols-12">
      <div className="flex flex-col justify-center px-[clamp(1.25rem,4vw,4rem)] py-18 lg:col-span-5 lg:py-28 min-[88rem]:ps-[calc((100vw-88rem)/2+4rem)]">
        <h2 className="text-title">{d.visit}</h2>
        <address className="mt-7 text-[clamp(1.375rem,1.1rem+1vw,1.875rem)] font-semibold not-italic leading-snug">{address.map((l) => <span key={l} className="block">{l}</span>)}</address>
        {mapsUrl && <a href={mapsUrl} rel="noopener" className="link-line mt-9 self-start text-lg font-semibold">{d.directions}</a>}
      </div>
      <div className="relative isolate min-h-[26rem] overflow-clip bg-midnight lg:col-span-7 lg:min-h-[40rem]">
        {shown ? (
          <iframe title={d.mapTitle} src={`https://www.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 size-full border-0" />
        ) : (
          <>
            <svg aria-hidden="true" viewBox={`-8 -8 ${size.w + 16} ${size.h + 16}`} className="absolute inset-x-0 top-[6%] -z-10 mx-auto h-[60%] w-[86%] lg:top-[7%] lg:h-[66%]">
              <path d={dots.map((p) => `M${p.x} ${p.y.toFixed(1)}h0`).join('')} stroke="var(--color-steel)" strokeOpacity="0.38" strokeWidth="5.4" strokeLinecap="round" />
              <circle cx={pin.x} cy={pin.y} r="5" fill="none" stroke="var(--color-lime)" strokeWidth="0.8" className="ping-slow" />
              <circle cx={pin.x} cy={pin.y} r="6.5" fill="var(--color-lime)" stroke="var(--color-midnight)" strokeWidth="2.5" />
            </svg>
            <div className="flex h-full min-h-[inherit] flex-col items-center justify-end gap-4 px-6 pb-9 text-center">
              <button type="button" onClick={() => setShown(true)} className="inline-flex min-h-13 items-center bg-lime px-7 font-semibold text-midnight hover:bg-white">{d.mapLoad}</button>
              <p className="max-w-[34ch] text-sm text-steel">{d.mapNote}</p>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
