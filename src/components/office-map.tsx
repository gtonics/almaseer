'use client';

import { useState } from 'react';
import { LiveField } from './live/live-field';
import type { Dictionary } from '@/i18n';

/** Google Maps sets cookies and is heavy, so it loads only when asked for. */
export function OfficeMap({ latitude, longitude, mapsUrl, address, d }: {
  latitude: string; longitude: string; mapsUrl: string | null; address: readonly string[]; d: Dictionary['contact'];
}) {
  const [shown, setShown] = useState(false);
  return (
    <div className="on-dark relative isolate h-[28rem] overflow-clip bg-navy text-white">
      {!shown && <LiveField />}
      {shown ? (
        <iframe title={d.mapTitle} src={`https://www.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 size-full border-0" />
      ) : (
        <div className="wrap flex h-full flex-col justify-end pb-12">
          <h2 className="text-section">{d.visit}</h2>
          <address className="mt-4 text-lead not-italic text-steel">{address.map((l) => <span key={l} className="block">{l}</span>)}</address>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
            <button type="button" onClick={() => setShown(true)} className="inline-flex min-h-12 items-center bg-lime px-6 font-semibold text-midnight hover:bg-white">{d.mapLoad}</button>
            {mapsUrl && <a href={mapsUrl} rel="noopener" className="link-line font-semibold">{d.directions}</a>}
          </div>
          <p className="mt-6 text-sm text-steel">{d.mapNote}</p>
        </div>
      )}
    </div>
  );
}
