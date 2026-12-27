'use client';

import { useState } from 'react';
import type { Dictionary } from '@/i18n';

type Props = { d: Dictionary['form']['mail']; text?: string; long?: string; mail: { subject: string; text: string }; email: string; phone: string };

/** Some email apps cut a link off at about this length, so a longer message is copied and pasted instead. */
const LIMIT = 1900;

/** Shown when the website could not send a form. The visitor sends the finished message from their own email. */
export function MailFallback({ d, text = d.text, long = d.long, mail, email, phone }: Props) {
  const [copied, setCopied] = useState(false);
  const full = `mailto:${email}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.text.replace(/\n/g, '\r\n'))}`;
  const fits = full.length <= LIMIT;
  const copy = async () => {
    try { await navigator.clipboard.writeText(mail.text); setCopied(true); } catch { /* The text can still be selected below. */ }
  };
  return (
    <div className="mb-9 border-t-[3px] border-lime bg-offwhite p-6 sm:p-8">
      <h3 className="text-2xl leading-tight">{d.title}</h3>
      <p className="mt-3 max-w-[56ch]">{fits ? text : long}</p>
      <a href={fits ? full : `mailto:${email}?subject=${encodeURIComponent(mail.subject)}`} onClick={fits ? undefined : copy}
        className="mt-6 inline-flex min-h-13 items-center bg-blue px-8 font-semibold text-white transition-colors hover:bg-blue-deep">{d.open}</a>
      <p className="mt-6 text-slate">{d.or} <a href={`mailto:${email}`} className="font-semibold text-blue underline underline-offset-4">{email}</a></p>
      <pre dir="auto" tabIndex={0} className="mt-3 max-h-56 overflow-auto whitespace-pre-wrap border border-mist bg-white p-4 font-sans text-base wrap-anywhere">{mail.text}</pre>
      <div className="mt-3 flex flex-wrap items-center gap-x-7">
        <button type="button" onClick={copy} className="min-h-11 font-semibold text-blue underline underline-offset-4">{d.copy}</button>
        <span role="status" className="font-semibold text-leaf">{copied ? d.copied : ''}</span>
        <a href={`tel:${phone.replace(/\s/g, '')}`} className="ms-auto flex min-h-11 items-center font-semibold text-blue"><bdi dir="ltr">{phone}</bdi></a>
      </div>
    </div>
  );
}
