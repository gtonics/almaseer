'use client';

import Link from 'next/link';
import { startTransition, useActionState, useEffect, useId, useRef, useState } from 'react';
import { submitClaim } from '@/app/actions';
import type { Dictionary } from '@/i18n';
import { initialFormState } from '@/lib/form-state';
import { MailFallback } from './mail-fallback';
import { DirectContact, Field, input, SpamGuard, Wrapper } from './form-parts';

type Props = { d: Dictionary['claim']; mail: Dictionary['form']['mail']; optional: string; choose: string; privacyLink: string; phone: string; email: string; legalHref: string };

export function ClaimForm(props: Props) {
  const [round, setRound] = useState(0);
  return <FormBody key={round} {...props} onRestart={() => setRound((r) => r + 1)} />;
}

function FormBody({ d, mail, optional, choose, privacyLink, phone, email, legalHref, onRestart }: Props & { onRestart: () => void }) {
  const [state, action, pending] = useActionState(submitClaim, initialFormState);
  const [opened, setOpened] = useState({ started: '', today: '' });
  const form = useRef<HTMLFormElement>(null);
  const notice = useRef<HTMLDivElement>(null);
  const uid = useId();

  useEffect(() => {
    // The visitor's own clock is only known in the browser. Swedish date format is YYYY-MM-DD.
    const id = requestAnimationFrame(() => setOpened({ started: String(Date.now()), today: new Date().toLocaleDateString('sv') }));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (state.status === 'invalid') form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    else if (state.status !== 'idle') notice.current?.focus();
  }, [state]);

  if (state.status === 'success') {
    return (
      <div ref={notice} tabIndex={-1} role="status" className="border-t-[3px] border-leaf bg-white p-8 outline-none sm:p-10">
        <h3 className="text-2xl">{d.successTitle}</h3>
        {state.reference && <p className="mt-3 text-lead">{d.reference} <strong className="font-semibold"><bdi dir="ltr">{state.reference}</bdi></strong>.</p>}
        <p className="mt-3 max-w-[56ch] text-slate">{d.success} <a href={`tel:${phone.replace(/\s/g, '')}`} className="font-semibold text-blue underline underline-offset-4"><bdi dir="ltr">{phone}</bdi></a>.</p>
        <p className="mt-3 max-w-[56ch] text-slate">{d.note}</p>
        <button type="button" onClick={onRestart} className="link-line mt-7 font-semibold text-blue">{d.another}</button>
      </div>
    );
  }

  const f = { state, d: { optional, errors: d.errors }, uid };
  const typeError = state.errors?.type;
  return (
    <form id="claim-form"
      ref={form}
      action={action}
      onSubmit={(e) => {
        // Submitting this way keeps every answer if something needs correcting.
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      noValidate
      className="scroll-mt-24 bg-white p-6 sm:p-10"
    >
      <div ref={notice} tabIndex={-1} role="alert" className="outline-none">
        {state.status === 'invalid' && <p className="mb-7 border-s-[3px] border-alert ps-4 font-medium">{d.invalid}</p>}
        {state.status === 'email' && state.mail && <MailFallback key={state.mail.text} d={mail} text={d.mailText} long={d.mailLong} mail={state.mail} email={email} phone={phone} />}
        {(state.status === 'failed' || state.status === 'limited') && (
          <p className="mb-7 border-s-[3px] border-alert ps-4">{state.status === 'failed' ? d.failed : d.limited} <DirectContact email={email} phone={phone} /></p>
        )}
      </div>
      <div className="grid items-start gap-x-6 gap-y-6 sm:grid-cols-2">
        <Wrapper id={`${uid}-type`} label={d.type}>
          <select id={`${uid}-type`} name="type" defaultValue={state.values?.type ?? ''} aria-required aria-invalid={typeError ? true : undefined} aria-describedby={typeError ? `${uid}-type-error` : undefined} className={`${input} h-13`}>
            <option value="">{choose}</option>
            {Object.entries(d.types).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          {typeError && <p id={`${uid}-type-error`} className="mt-2 text-base font-medium text-alert">{d.errors.type}</p>}
        </Wrapper>
        <Field {...f} name="date" label={d.date} type="date" max={opened.today || undefined} />
        <div className="sm:col-span-2"><Field {...f} name="location" label={d.location} /></div>
        <div className="sm:col-span-2"><Field {...f} name="details" label={d.details} hint={d.detailsHint} multiline /></div>
        <div className="sm:col-span-2"><Field {...f} name="insured" label={d.insured} hint={d.insuredHint} autoComplete="organization" /></div>
        <Field {...f} name="policy" label={d.policy} optional />
        <Field {...f} name="siteContact" label={d.siteContact} optional />
        <div className="sm:col-span-2"><Field {...f} name="name" label={d.name} autoComplete="name" /></div>
        <Field {...f} name="telephone" label={d.telephone} type="tel" autoComplete="tel" />
        <Field {...f} name="email" label={d.email} type="email" autoComplete="email" />
      </div>
      <SpamGuard started={opened.started} />
      <div className="mt-8 flex flex-col items-start gap-5">
        <button type="submit" disabled={pending} className="inline-flex min-h-13 items-center justify-center bg-blue px-8 text-base font-semibold text-white transition-colors hover:bg-blue-deep disabled:cursor-wait disabled:bg-slate">{pending ? d.sending : d.submit}</button>
        <p className="max-w-[64ch] text-sm text-slate">{d.note} <Link href={legalHref} className="text-blue underline underline-offset-4">{privacyLink}</Link>.</p>
      </div>
    </form>
  );
}
