import { ar } from './ar';
import type { Dictionary } from './en';
import { ku } from './ku';
import type { Locale } from './config';

type Deep<T> = T extends string ? string : T extends readonly (infer U)[] ? readonly U[] : { [K in keyof T]?: Deep<T[K]> };
type Text = { title: string; text: string };
type SectionText = { heading: string; body?: string; items?: readonly Text[] };

/** What a translated homepage holds: words only. Everything else is taken from the English content. */
export type Translation = {
  ui: Deep<Dictionary>;
  company: { legalName: string; regulator: string; addressLines: readonly string[]; hoursDays: string; hoursTime: string; disclaimer: string };
  home: { heading: string; intro: string; seoTitle: string; seoDescription: string; sections: Record<string, SectionText> };
  story: {
    doorsHeading: string; doorsBody: string; featureHeading: string; featureText: string; featureLead: string; featureSource: string; featureFigures: readonly { label: string }[]; journeyHeading: string; journeyBody: string;
    doors: readonly { name: string; text: string; points: readonly string[]; action: string }[];
    stages: readonly { place: string; title: string; text: string }[];
  };
  market: { heading: string; text: string; source: string };
  layers: readonly Text[];
  guide: SectionText;
  risk?: SectionText;
  /** Names of the key facts pages, by slug. */
  keyFacts?: Record<string, string>;
  documents?: Record<string, { title: string; summary: string; date: string }>;
  sectors: Record<string, { name: string; summary: string; information: readonly string[]; branches?: readonly string[]; covers?: readonly string[]; fields?: Record<string, readonly string[]> }>;
};

const translations: Partial<Record<Locale, Translation>> = { ar, ku };
export const translationFor = (l: Locale) => translations[l];

/** Lays translated text over English text, so that a missing string falls back to English instead of disappearing. */
export function overlay<T>(base: T, over: unknown): T {
  if (over === undefined || over === null) return base;
  if (Array.isArray(base) || typeof base !== 'object' || base === null) return over as T;
  const result = { ...base } as Record<string, unknown>;
  for (const [k, v] of Object.entries(over)) result[k] = overlay(result[k], v);
  return result as T;
}

/** The same for lists of records that stay in the English order, such as the stages of the example project. */
const overlayList = <T>(base: readonly T[], over: readonly unknown[] = []): T[] => base.map((b, i) => overlay(b, over[i]));

type Story = { doors: readonly object[]; stages: readonly object[]; featureFigures: readonly object[] };
export function localiseStory<T extends Story>(l: Locale, story: T): T {
  const over = translations[l]?.story;
  return over ? { ...story, ...over, doors: overlayList(story.doors, over.doors), stages: overlayList(story.stages, over.stages), featureFigures: overlayList(story.featureFigures, over.featureFigures) } : story;
}

type SectorWords = { name: string; summary: string; information: readonly string[]; branches: readonly { name: string; covers: readonly { title: string }[] }[]; inquiryFields: readonly { id: string; label: string; options: readonly string[] }[] };
export function localiseSector<T extends SectorWords>(l: Locale, slug: string, sector: T): T {
  const w = translations[l]?.sectors[slug];
  if (!w) return sector;
  // Only the first branch, Oil & Gas, has its covers named on the homepage.
  const branches = sector.branches.map((b, i) => ({ ...b, name: w.branches?.[i] ?? b.name, covers: i ? b.covers : b.covers.map((c, n) => ({ ...c, title: w.covers?.[n] ?? c.title })) }));
  // Each field is written as its label, then its choices.
  const inquiryFields = sector.inquiryFields.map((f) => { const [label, ...options] = w.fields?.[f.id] ?? []; return label ? { ...f, label, options } : f; });
  return { ...sector, name: w.name, summary: w.summary, information: w.information, branches, inquiryFields };
}

type PageWords = { sections: readonly { id: string; heading: string; body: string; items: readonly object[] }[] };
export function localisePage<T extends PageWords>(l: Locale, slug: string, page: T): T {
  const words = translations[l];
  if (!words) return page;
  const { sections, ...head } = slug === 'home' ? words.home : { sections: { layers: { items: words.layers }, guide: words.guide, ...(slug === 'services' && words.risk && { 'risk-management': words.risk }) } as Record<string, Partial<SectionText>> };
  return {
    ...page, ...head,
    sections: page.sections.map((x) => { const o = sections[x.id]; return o ? { ...x, heading: o.heading ?? x.heading, body: o.body ?? x.body, items: overlayList(x.items, o.items) } : x; }),
  };
}
