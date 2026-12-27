import 'server-only';
import { z } from 'zod';

const line = (max: number) =>
  z.string().trim().max(max, 'tooLong').transform((v) => v.replace(/[\r\n\t]+/g, ' '));

export const inquirySchema = z.object({
  name: line(120).pipe(z.string().min(2, 'name')),
  company: line(160),
  email: z.string().trim().max(200, 'tooLong').pipe(z.email('email')),
  telephone: line(40).pipe(z.string().regex(/^$|^[+()\d\s.\-]{6,}$/, 'telephone')),
  country: line(80).pipe(z.string().min(2, 'country')),
  sector: line(60),
  details: z.string().trim().min(10, 'details').max(5000, 'tooLong'),
});

export const newsletterSchema = z.object({ email: z.string().trim().max(200, 'tooLong').pipe(z.email('email')) });

export const claimTypes = ['motor', 'medical', 'accident', 'property', 'liability', 'construction', 'cargo', 'energy', 'other'] as const;

/** A day's grace allows for people reporting from time zones ahead of the server. */
const pastDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && Date.parse(value) <= Date.now() + 864e5;

export const claimSchema = z.object({
  name: line(120).pipe(z.string().min(2, 'name')),
  insured: line(160).pipe(z.string().min(2, 'insured')),
  email: z.string().trim().max(200, 'tooLong').pipe(z.email('email')),
  telephone: line(40).pipe(z.string().regex(/^[+()\d\s.\-]{6,}$/, 'telephone')),
  policy: line(80),
  type: z.enum(claimTypes, 'type'),
  date: z.string().refine(pastDate, 'date'),
  location: line(200).pipe(z.string().min(2, 'location')),
  siteContact: line(160),
  details: z.string().trim().min(10, 'details').max(5000, 'tooLong'),
});
