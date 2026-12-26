'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Dictionary } from '@/i18n';
import { clients, detailFor, needs, resolveGuide, type Client, type Detail, type Need } from '@/lib/guide';

type GuideSector = { slug: string; name: string; summary: string; href: string; inquiry: string; information: string[] };

export function InquiryGuide({ sectors, d }: { sectors: GuideSector[]; d: Dictionary['guide'] }) {
  const [client, setClient] = useState<Client>();
  const [need, setNeed] = useState<Need>();
  const [detail, setDetail] = useState<Detail>();
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const step = !client ? 1 : !need ? 2 : !detail ? 3 : 4;
  // Move focus with the questions, so keyboard and screen reader users follow along.
  useEffect(() => { if (moved.current) heading.current?.focus({ preventScroll: true }); }, [step]);
  const go = (fn: () => void) => { moved.current = true; fn(); };

  const back = () => go(() => { if (detail) setDetail(undefined); else if (need) setNeed(undefined); else setClient(undefined); });
  const restart = () => go(() => { setClient(undefined); setNeed(undefined); setDetail(undefined); });

  if (client && need && detail) {
    const { slug, notes } = resolveGuide(client, need, detail);
    const s = sectors.find((x) => x.slug === slug)!;
    return (
      <div className="bg-white p-6 sm:p-10">
        <p className="text-slate">{d.result}</p>
        <h3 ref={heading} tabIndex={-1} className="mt-1 text-3xl leading-tight outline-none">{s.name}</h3>
        <p className="mt-3 max-w-[56ch] text-slate">{s.summary}</p>
        {notes.map((n) => <p key={n} className="mt-5 max-w-[60ch] border-s-[3px] border-leaf ps-4">{d.notes[n]}</p>)}
        <h4 className="mt-8 font-semibold">{d.ready}</h4>
        <ul className="mt-3 list-disc space-y-1.5 ps-5 text-slate marker:text-blue">{s.information.slice(0, 5).map((i) => <li key={i}>{i}</li>)}</ul>
        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link href={s.inquiry} className="inline-flex min-h-12 items-center bg-blue px-6 font-semibold text-white hover:bg-blue-deep">{d.start}</Link>
          <Link href={s.href} className="link-line font-semibold text-blue">{d.readMore}</Link>
          <button type="button" onClick={restart} className="link-line font-semibold text-slate">{d.restart}</button>
        </div>
        <p className="mt-8 text-sm text-slate">{d.note}</p>
      </div>
    );
  }

  type Choice = Client | Need | Detail;
  const q: { question: keyof typeof d.questions; options: readonly Choice[]; pick: (v: Choice) => void } = !client
    ? { question: 'client', options: clients, pick: (v) => setClient(v as Client) }
    : !need
      ? { question: 'need', options: needs, pick: (v) => setNeed(v as Need) }
      : { ...detailFor(need), pick: (v) => setDetail(v as Detail) };

  return (
    <div className="bg-white p-6 sm:p-10">
      <div className="flex min-h-8 items-center justify-between">
        <p className="text-slate">{d.step} {step} {d.of} 3</p>
        {step > 1 && <button type="button" onClick={back} className="link-line font-semibold text-blue">{d.back}</button>}
      </div>
      <h3 ref={heading} tabIndex={-1} className="mt-2 text-2xl leading-tight outline-none sm:text-3xl">{d.questions[q.question]}</h3>
      <ul className="mt-7 border-t border-mist">
        {q.options.map((o) => (
          <li key={o} className="border-b border-mist">
            <button type="button" onClick={() => go(() => q.pick(o))} className="flex min-h-14 w-full items-center justify-between gap-4 py-3 text-start text-lg font-medium transition-[padding,color] duration-300 hover:ps-3 hover:text-blue rtl:hover:pe-0">
              {d.options[o]}
              <svg aria-hidden="true" viewBox="0 0 8 12" className="w-2 shrink-0 text-blue rtl:-scale-x-100"><path d="M1.5 1 6.5 6l-5 5" fill="none" stroke="currentColor" strokeWidth="1.75" /></svg>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
