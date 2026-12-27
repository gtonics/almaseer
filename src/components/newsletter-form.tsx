'use client';

import { startTransition, useActionState, useEffect, useId, useState } from 'react';
import { submitNewsletter } from '@/app/actions';
import type { Dictionary } from '@/i18n';
import { initialFormState } from '@/lib/form-state';
import { SpamGuard } from './form-parts';

/** Newsletter sign-up in the footer. The team adds each address to its list. */
export function NewsletterForm({ d, error, to }: { d: Dictionary['newsletter']; error: string; to: string }) {
  const [state, action, pending] = useActionState(submitNewsletter, initialFormState);
  const [started, setStarted] = useState('');
  const uid = useId();
  useEffect(() => {
    const id = requestAnimationFrame(() => setStarted(String(Date.now())));
    return () => cancelAnimationFrame(id);
  }, []);
  const invalid = state.status === 'invalid';
  const mail = state.mail && `mailto:${to}?subject=${encodeURIComponent(state.mail.subject)}&body=${encodeURIComponent(state.mail.text)}`;
  return (
    <div className="relative mt-8">
      <h2 className="text-base font-semibold tracking-normal">{d.heading}</h2>
      {state.status !== 'success' && (
        <form action={action} noValidate onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); }}>
          <label htmlFor={uid} className="mt-2 block text-steel">{d.label}</label>
          <div className="mt-2 flex">
            <input id={uid} name="email" type="email" autoComplete="email" dir="ltr" defaultValue={state.values?.email} aria-required="true" aria-invalid={invalid || undefined} aria-describedby={`${uid}-status`}
              className="h-12 w-full min-w-0 border border-steel/60 bg-transparent px-3 text-base text-white hover:border-white" />
            <button type="submit" disabled={pending} className="h-12 shrink-0 bg-lime px-4 font-semibold text-midnight transition-colors hover:bg-white disabled:opacity-70">{pending ? d.sending : d.submit}</button>
          </div>
          <SpamGuard started={started} />
        </form>
      )}
      <p id={`${uid}-status`} role="status" className="mt-3 text-base text-white empty:hidden">
        {invalid ? error : state.status === 'success' ? d.success : state.status === 'failed' || state.status === 'limited' ? d.failed
          : state.status === 'email' && mail ? <>{d.email} <a href={mail} className="font-semibold underline underline-offset-4">{d.open}</a></> : null}
      </p>
    </div>
  );
}
