import { defaultLocale, type Locale } from './config';
import { en, type Dictionary } from './en';
import { overlay, translationFor } from './localise';

const cache = new Map<Locale, Dictionary>([[defaultLocale, en]]);
export function t(locale: Locale): Dictionary {
  let d = cache.get(locale);
  if (!d) cache.set(locale, (d = overlay(en, translationFor(locale)?.ui)));
  return d;
}
export type { Dictionary };
