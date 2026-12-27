'use client';

import Script from 'next/script';
import { useSyncExternalStore } from 'react';
import type { Dictionary } from '@/i18n';

const id = process.env.NEXT_PUBLIC_GA_ID;
const KEY = 'analytics-consent';
const listeners = new Set<() => void>();
let memory: string | null = null;

const read = () => { try { return localStorage.getItem(KEY) ?? memory; } catch { return memory; } };
const write = (value: string) => {
  memory = value;
  try { localStorage.setItem(KEY, value); } catch { /* Storage may be blocked. Ask again next visit. */ }
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

type Gtag = (...args: unknown[]) => void;

/** Records a sent inquiry, by sector only. No personal details are included. */
export function trackInquiry(sector: string) {
  (window as unknown as { gtag?: Gtag }).gtag?.('event', 'generate_lead', { insurance_sector: sector || 'general' });
}

export function Analytics({ d }: { d: Dictionary['consent'] }) {
  const consent = useSyncExternalStore(subscribe, read, () => 'pending');
  if (!id) return null;
  if (consent === 'yes') {
    return (
      <>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
        <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}');`}</Script>
      </>
    );
  }
  if (consent !== null) return null;
  return (
    <section aria-label="Cookies" className="fixed inset-x-4 bottom-4 z-40 max-md:bottom-20 max-w-md border border-mist bg-white p-5 shadow-[0_16px_40px_-16px_rgb(7_26_51/0.4)] sm:start-auto sm:end-6">
      <p>{d.text}</p>
      <div className="mt-4 flex gap-3">
        <button type="button" onClick={() => write('no')} className="min-h-11 flex-1 border border-ink/30 font-semibold">{d.decline}</button>
        <button type="button" onClick={() => write('yes')} className="min-h-11 flex-1 border border-ink/30 font-semibold">{d.accept}</button>
      </div>
    </section>
  );
}
