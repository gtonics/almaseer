import type { Locale } from './config';
import { en, type Dictionary } from './en';

const dictionaries: Record<Locale, Dictionary> = { en };
export const t = (locale: Locale): Dictionary => dictionaries[locale];
export type { Dictionary };
