'use client';

import Link from 'next/link';
import { startTransition, useActionState, useEffect, useId, useRef, useState } from 'react';
import { submitInquiry } from '@/app/actions';
import type { Dictionary } from '@/i18n';
import type { SectorOption } from '@/lib/content';
import { initialFormState } from '@/lib/form-state';
import { trackInquiry } from './analytics';
import { MailFallback } from './mail-fallback';
import { DirectContact, Field, input, SpamGuard, Wrapper } from './form-parts';

type Props = {
  d: Dictionary['form']; readyLabel: string; sectors: SectorOption[]; fixedSector?: string;
  phone: string; email: string; legalHref: string;
};


export function InquiryForm(props: Props) {
  // A new key gives a completely fresh form after "Send another inquiry".
  const [round, setRound] = useState(0);
  return <FormBody key={round} {...props} onRestart={() => setRound((r) => r + 1)} />;
}

function FormBody({ d, readyLabel, sectors, fixedSector, phone, email, legalHref, onRestart }: Props & { onRestart: () => void }) {
  const [state, action, pending] = useActionState(submitInquiry, initialFormState);
  const [slug, setSlug] = useState(fixedSector ?? '');
  const [started, setStarted] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const notice = useRef<HTMLDivElement>(null);
  const uid = useId();
  const sector = sectors.find((s) => s.slug === slug);

  useEffect(() => {
    // Set after load: the time is only known in the browser, and the sector may come from a link.
    const id = requestAnimationFrame(() => {
      setStarted(String(Date.now()));
      const wanted = new URLSearchParams(window.location.search).get('sector');
      if (!fixedSector && wanted && sectors.some((s) => s.slug === wanted)) setSlug(wanted);
    });
    return () => cancelAnimationFrame(id);
  }, [fixedSector, sectors]);

  useEffect(() => {
    if (state.status === 'invalid') form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    else if (state.status !== 'idle') notice.current?.focus();
    if (state.status === 'success') trackInquiry(slug);
    // Only when a new result arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (state.status === 'success') {
    return (
      <div ref={notice} tabIndex={-1} role="status" className="border-t-[3px] border-leaf bg-white p-8 outline-none sm:p-10">
        <h3 className="text-2xl">{d.successTitle}</h3>
        <p className="mt-3 max-w-[52ch] text-slate">{d.success} <a href={`tel:${phone.replace(/\s/g, '')}`} className="font-semibold text-blue underline underline-offset-4"><bdi dir="ltr">{phone}</bdi></a>.</p>
        <button type="button" onClick={onRestart} className="link-line mt-7 font-semibold text-blue">{d.another}</button>
      </div>
    );
  }

  // React resets a form after its action runs, which would lose the chosen sector. Submitting this way
  // keeps every answer. The action attribute still works if JavaScript has not loaded.
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };

  const f = { state, d, uid };
  return (
    <form id="inquiry-form" ref={form} action={action} onSubmit={onSubmit} noValidate className="scroll-mt-36 bg-white p-6 sm:p-10">
      <div ref={notice} tabIndex={-1} role="alert" className="outline-none">
        {state.status === 'invalid' && <p className="mb-7 border-s-[3px] border-alert ps-4 font-medium">{d.invalid}</p>}
        {state.status === 'email' && state.mail && <MailFallback key={state.mail.text} d={d.mail} mail={state.mail} email={email} phone={phone} />}
        {(state.status === 'failed' || state.status === 'limited') && (
          <p className="mb-7 border-s-[3px] border-alert ps-4">
            {state.status === 'failed' ? d.failed : d.limited}{' '}
            <DirectContact email={email} phone={phone} />
          </p>
        )}
      </div>

      <div className="grid gap-x-6 gap-y-6 sm:grid-cols-2">
        <Field {...f} name="name" label={d.name} autoComplete="name" />
        <Field {...f} name="company" label={d.company} autoComplete="organization" optional />
        <Field {...f} name="email" label={d.email} type="email" autoComplete="email" />
        <Field {...f} name="telephone" label={d.telephone} type="tel" autoComplete="tel" optional />
        <Field {...f} name="country" label={d.country} autoComplete="country-name" />
        {fixedSector ? (
          <input type="hidden" name="sector" value={fixedSector} />
        ) : (
          <Wrapper id={`${uid}-sector`} label={d.sector}>
            <select id={`${uid}-sector`} name="sector" value={slug} onChange={(e) => setSlug(e.target.value)} className={`${input} h-13`}>
              <option value="">{d.sectorNone}</option>
              {sectors.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
            </select>
          </Wrapper>
        )}
        {sector?.fields.map((x) => (
          <Wrapper key={`${slug}-${x.id}`} id={`${uid}-${x.id}`} label={x.label} optional={d.optional}>
            {x.type === 'select' ? (
              <select id={`${uid}-${x.id}`} name={`extra_${x.id}`} defaultValue={state.values?.[`extra_${x.id}`] ?? ''} className={`${input} h-13`}>
                <option value="">{d.choose}</option>
                {x.options.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : (
              <input id={`${uid}-${x.id}`} name={`extra_${x.id}`} maxLength={300} defaultValue={state.values?.[`extra_${x.id}`]} className={`${input} h-13`} />
            )}
          </Wrapper>
        ))}
        <div className="sm:col-span-2"><Field {...f} name="details" label={d.details} multiline hint={d.detailsHint} /></div>
      </div>

      {sector && !fixedSector && (
        <details className="group mt-6 border-y border-mist">
          <summary className="flex min-h-13 items-center justify-between font-semibold text-blue">{readyLabel}<span aria-hidden="true" className="text-xl group-open:rotate-45">+</span></summary>
          <ul className="list-disc space-y-1.5 pb-5 ps-5 text-slate marker:text-blue">{sector.information.map((i) => <li key={i}>{i}</li>)}</ul>
        </details>
      )}

      <SpamGuard started={started} />

      <div className="mt-8 flex flex-col items-start gap-5">
        <button type="submit" disabled={pending} className="inline-flex min-h-13 items-center justify-center bg-blue px-8 text-base font-semibold text-white transition-colors hover:bg-blue-deep disabled:cursor-wait disabled:bg-slate">
          {pending ? d.sending : d.submit}
        </button>
        <p className="max-w-[64ch] text-sm text-slate">{d.privacy} <Link href={legalHref} className="text-blue underline underline-offset-4">{d.privacyLink}</Link>.</p>
      </div>
    </form>
  );
}
