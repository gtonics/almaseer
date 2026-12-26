'use client';

import Script from 'next/script';
import type { ReactNode } from 'react';
import type { FormState } from '@/lib/form-state';

export const input =
  'mt-2 block w-full border border-slate/60 bg-white px-4 text-base text-ink transition-colors placeholder:text-slate hover:border-ink focus:border-blue aria-invalid:border-2 aria-invalid:border-alert';
const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/** Spam protection used by every form. "started" is the time the form appeared, set in the browser. */
export function SpamGuard({ started }: { started: string }) {
  return (
    <>
      {/* Left empty by people. Automated senders tend to fill it in. */}
      <div aria-hidden="true" className="absolute -start-[200vw] h-px w-px overflow-hidden">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <input type="hidden" name="started" value={started} />
      {siteKey && (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
          <div className="cf-turnstile mt-6" data-sitekey={siteKey} data-theme="light" />
        </>
      )}
    </>
  );
}

/** Contact details shown when a form could not be sent. */
export function DirectContact({ email, phone }: { email: string; phone: string }) {
  const link = 'font-semibold text-blue underline underline-offset-4';
  return <><a className={link} href={`mailto:${email}`}>{email}</a>, <a className={link} href={`tel:${phone.replace(/\s/g, '')}`}><bdi dir="ltr">{phone}</bdi></a>.</>;
}

export function Wrapper({ id, label, optional, children }: { id: string; label: string; optional?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="font-semibold">{label}{optional && <span className="font-normal text-slate"> ({optional})</span>}</label>
      {children}
    </div>
  );
}

export function Field({ name, label, max, type = 'text', optional = false, multiline = false, hint, autoComplete, state, d, uid }: {
  name: string; label: string; max?: string; type?: string; optional?: boolean; multiline?: boolean; hint?: string;
  autoComplete?: string; state: FormState; d: { optional: string; errors: Record<string, string> }; uid: string;
}) {
  const id = `${uid}-${name}`;
  const code = state.errors?.[name];
  const describedBy = [hint && `${id}-hint`, code && `${id}-error`].filter(Boolean).join(' ') || undefined;
  const shared = {
    id, name, autoComplete, defaultValue: state.values?.[name], 'aria-invalid': code ? true : undefined,
    'aria-describedby': describedBy, 'aria-required': optional ? undefined : true,
  };
  return (
    <Wrapper id={id} label={label} optional={optional ? d.optional : undefined}>
      {hint && <p id={`${id}-hint`} className="mt-1 text-base text-slate">{hint}</p>}
      {multiline ? <textarea {...shared} rows={6} maxLength={5000} className={`${input} py-3`} /> : <input {...shared} type={type} max={max} className={`${input} h-13`} />}
      {code && <p id={`${id}-error`} className="mt-2 text-base font-medium text-alert">{d.errors[code] ?? d.errors[name]}</p>}
    </Wrapper>
  );
}
