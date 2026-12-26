'use client';

import { useEffect, useState } from 'react';
import type { Dictionary } from '@/i18n';
import type { Locale } from '@/i18n/config';

const minutes = (clock: string) => { const [h, m] = clock.split(':').map(Number); return h * 60 + m; };

/** Compares the time in Baghdad with the office hours set in the CMS. Iraq has no summer time, so UTC+3 always holds. */
function read(opensAt: string, closesAt: string, closedDay: number) {
  const there = new Date(Date.now() + 3 * 3600e3);
  const day = there.getUTCDay();
  const now = there.getUTCHours() * 60 + there.getUTCMinutes();
  const works = (d: number) => d % 7 !== closedDay;
  const open = works(day) && now >= minutes(opensAt) && now < minutes(closesAt);
  let next = works(day) && now < minutes(opensAt) ? day : day + 1;
  while (!works(next)) next += 1;
  return { time: there.toISOString().slice(11, 16), open, next: next % 7 };
}

/** A live note on whether the office is open. It appears after load, because only the browser knows the time. */
export function OfficeStatus({ opensAt, closesAt, closedDay, locale, d }: { opensAt: string; closesAt: string; closedDay: string; locale: Locale; d: Dictionary['contact'] }) {
  const [state, setState] = useState<ReturnType<typeof read>>();
  useEffect(() => {
    const update = () => setState(read(opensAt, closesAt, Number(closedDay)));
    const first = requestAnimationFrame(update);
    const timer = setInterval(update, 20000);
    return () => { cancelAnimationFrame(first); clearInterval(timer); };
  }, [opensAt, closesAt, closedDay]);
  // 7 January 2024 was a Sunday.
  const day = state && new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 7 + state.next)));
  return (
    <p className="mt-2 flex min-h-[3.2em] gap-x-3">
      {state && (
        <>
          <span aria-hidden="true" className={`mt-[0.45em] size-2.5 shrink-0 rounded-full ${state.open ? 'bg-lime' : 'border-2 border-current'}`} />
          <span>{d.now.replace('{time}', state.time)} {state.open ? d.open : d.opens.replace('{day}', day!).replace('{time}', opensAt.replace(/^0/, ''))}</span>
        </>
      )}
    </p>
  );
}
