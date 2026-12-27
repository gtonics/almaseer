'use server';

import { headers } from 'next/headers';
import { getCompany, getSector } from '@/lib/content';
import type { ZodError } from 'zod';
import { t } from '@/i18n';
import type { FormState } from '@/lib/form-state';
import { claimSchema, inquirySchema, newsletterSchema } from '@/lib/inquiry';
import { allowRequest } from '@/lib/rate-limit';
import { defaultLocale } from '@/i18n/config';

const MIN_FILL_TIME = 3000;

async function passesTurnstile(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    signal: AbortSignal.timeout(8000),
  });
  return res.ok && ((await res.json()) as { success: boolean }).success;
}

type Message = { to?: string; subject: string; text: string; replyTo: string; data: Record<string, unknown> };

/** Sends the inquiry. Returns false if nothing is configured, so visitors never see a false success. */
async function deliver({ to: override, subject, text, replyTo, data }: Message): Promise<boolean> {
  const { RESEND_API_KEY, INQUIRY_WEBHOOK_URL, INQUIRY_FROM, INQUIRY_TO, INQUIRY_DELIVERY, NODE_ENV } = process.env;
  let sent = false;

  if (RESEND_API_KEY && INQUIRY_FROM) {
    const to = override || INQUIRY_TO || (await getCompany(defaultLocale)).email;
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: INQUIRY_FROM, to: to.split(',').map((a) => a.trim()), reply_to: replyTo, subject, text }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`Email service returned ${res.status}`);
    sent = true;
  }
  if (INQUIRY_WEBHOOK_URL) {
    const res = await fetch(INQUIRY_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok && !sent) throw new Error(`Webhook returned ${res.status}`);
    sent = sent || res.ok;
  }
  if (!sent && INQUIRY_DELIVERY === 'log' && NODE_ENV !== 'production') {
    console.info(`[inquiry]\n${subject}\n${text}`);
    sent = true;
  }
  return sent;
}

const readValues = (form: FormData) =>
  Object.fromEntries([...form.entries()].filter((e): e is [string, string] => typeof e[1] === 'string' && !e[0].startsWith('$')));

/** Traps for automated submissions: a hidden field, and forms completed implausibly fast. */
const looksAutomated = (values: Record<string, string>) => {
  const started = Number(values.started);
  return Boolean(values.website) || Boolean(started && Date.now() - started < MIN_FILL_TIME);
};

function errorCodes(error: ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) errors[String(issue.path[0])] ??= issue.message;
  return errors;
}

/** Rate limit, spam check and delivery, shared by all forms. Each form has its own allowance. */
async function send(kind: 'inquiry' | 'claim' | 'newsletter', values: Record<string, string>, message: () => Promise<Message>): Promise<FormState> {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  if (!allowRequest(`${kind}:${ip}`)) return { status: 'limited', values };
  const { subject, text, ...rest } = await message();
  try {
    if (!(await passesTurnstile(values['cf-turnstile-response'] ?? '', ip))) return { status: 'failed', values };
    if (await deliver({ subject, text, ...rest })) return { status: 'success' };
    console.error(`[${kind}] No delivery method is configured. See .env.example.`);
  } catch (error) {
    console.error(`[${kind}] Delivery failed:`, error instanceof Error ? error.message : error);
  }
  // Nothing was sent, so the visitor gets the finished message to send from their own email.
  return { status: 'email', mail: { subject, text }, values };
}

const list = (rows: (readonly [string, string])[]) => rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');

export async function submitInquiry(_: FormState, form: FormData): Promise<FormState> {
  const values = readValues(form);
  if (looksAutomated(values)) return { status: 'failed', values };
  const parsed = inquirySchema.safeParse({ name: '', company: '', email: '', telephone: '', country: '', sector: '', details: '', ...values });
  if (!parsed.success) return { status: 'invalid', errors: errorCodes(parsed.error), values };

  return send('inquiry', values, async () => {
    const d = parsed.data;
    const sector = await getSector(defaultLocale, d.sector);
    const extra = (sector?.inquiryFields ?? [])
      .map((f) => [f.label, (values[`extra_${f.id}`] ?? '').trim().slice(0, 300)] as const)
      .filter(([, value]) => value);
    return {
      subject: `Website inquiry: ${sector?.name ?? 'General'} (${d.company || d.name})`,
      text: `${list([['Name', d.name], ['Company', d.company], ['Email', d.email], ['Telephone', d.telephone], ['Country', d.country], ['Sector', sector?.name ?? 'Not specified'], ...extra])}\n\nInquiry:\n${d.details}\n`,
      replyTo: d.email,
      data: { kind: 'inquiry', ...d, sector: sector?.name ?? null, extra: Object.fromEntries(extra), receivedAt: new Date().toISOString() },
    };
  });
}

export async function submitNewsletter(_: FormState, form: FormData): Promise<FormState> {
  const values = readValues(form);
  const parsed = newsletterSchema.safeParse({ email: '', ...values });
  if (!parsed.success) return { status: 'invalid', errors: errorCodes(parsed.error), values };
  if (looksAutomated(values)) return { status: 'failed', values };
  const { email } = parsed.data;
  return send('newsletter', values, async () => ({
    subject: 'Newsletter sign-up',
    text: `Please add this address to the Almaseer Insurance newsletter: ${email}\n`,
    replyTo: email,
    data: { kind: 'newsletter', email, receivedAt: new Date().toISOString() },
  }));
}

/** Short reference for the visitor to quote. It identifies the report, not a claim. Avoids letters that look like digits. */
const makeReference = () => {
  const letters = 'ACDEFGHJKLMNPQRTUVWXY34679';
  const code = [...crypto.getRandomValues(new Uint8Array(5))].map((n) => letters[n % letters.length]).join('');
  return `WEB-${new Date().toISOString().slice(2, 10).replaceAll('-', '')}-${code}`;
};

export async function submitClaim(_: FormState, form: FormData): Promise<FormState> {
  const values = readValues(form);
  if (looksAutomated(values)) return { status: 'failed', values };
  const parsed = claimSchema.safeParse({ name: '', insured: '', email: '', telephone: '', policy: '', type: '', date: '', location: '', siteContact: '', details: '', ...values });
  if (!parsed.success) return { status: 'invalid', errors: errorCodes(parsed.error), values };

  const reference = makeReference();
  const result = await send('claim', values, async () => {
    const d = parsed.data;
    const type = t(defaultLocale).claim.types[d.type];
    return {
      to: process.env.CLAIMS_TO,
      subject: `Loss reported online: ${type} (${d.insured}) ${reference}`,
      text: `${list([['Reference', reference], ['Policyholder', d.insured], ['Policy number', d.policy || 'Not given'], ['Type of loss', type], ['Date of loss', d.date], ['Location', d.location], ['Reported by', d.name], ['Telephone', d.telephone], ['Email', d.email], ['Contact on site', d.siteContact]])}\n\nWhat happened:\n${d.details}\n`,
      replyTo: d.email,
      data: { kind: 'claim', reference, ...d, receivedAt: new Date().toISOString() },
    };
  });
  return result.status === 'success' ? { ...result, reference } : result;
}
