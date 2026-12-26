import 'server-only';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { cache } from 'react';
import { createReader } from '@keystatic/core/reader';
import { config } from '@keystatic/core';
import { contentFor } from '../../keystatic.config';
import { defaultLocale, isLocale, type Locale } from '@/i18n/config';
import { localisePage, localiseSector, localiseStory, overlay, translationFor } from '@/i18n/localise';

/** The full site lives in content/en. */
const readerFor = cache((locale: Locale) =>
  createReader(process.cwd(), config({ storage: { kind: 'local' }, ...contentFor(isLocale(locale) ? locale : defaultLocale) })),
);

/** Pages and sectors translated in full, in content/ar. Kurdish has none yet. */
const arabic = cache(() => createReader(process.cwd(), config({ storage: { kind: 'local' }, ...contentFor('ar') })));

async function must<T>(value: Promise<T | null>, what: string): Promise<T> {
  const result = await value;
  if (!result) throw new Error(`Missing content: ${what}`);
  return result;
}

export const getCompany = cache(async (l: Locale) => overlay(await must(readerFor(l).singletons.company.read(), 'company'), translationFor(l)?.company));
export const getFacts = cache((l: Locale) => must(readerFor(l).singletons.facts.read(), 'facts'));
export const getMarket = cache(async (l: Locale) => overlay(await must(readerFor(l).singletons.market.read(), 'market share'), translationFor(l)?.market));
export const getStory = cache(async (l: Locale) => localiseStory(l, await must(readerFor(l).singletons.story.read(), 'homepage story')));
export const getPeople = cache((l: Locale) => must(readerFor(l).singletons.people.read(), 'people'));
export const getGeneralFaqs = cache(
  async (l: Locale) => (await must(readerFor(l).singletons.generalFaqs.read(), 'general FAQs')).faqs,
);

export const getSectors = cache(async (l: Locale) => {
  const all = await readerFor(l).collections.sectors.all();
  const full = new Map(l === 'ar' ? (await arabic().collections.sectors.all()).map((s) => [s.slug, s.entry]) : []);
  return all
    .map(({ slug, entry }) => ({ slug, entry: full.get(slug) ?? localiseSector(l, slug, entry) }))
    .map(({ slug, entry }) => ({
      slug, ...entry, image: entry.image ?? '/images/sectors/energy/image.jpg',
      // A sector split into branches still answers searches for everything its branches hold.
      covers: [...entry.covers, ...entry.branches.flatMap((b) => b.covers)],
      audiences: [...entry.audiences, ...entry.branches.flatMap((b) => b.audiences)],
    }))
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
});
export const getKeyFacts = cache(async (l: Locale) => {
  const all = await readerFor(l).collections.keyFacts.all();
  const names = translationFor(l)?.keyFacts;
  return all.map(({ slug, entry }) => ({ slug, ...entry, name: names?.[slug] ?? entry.name })).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
});
export type Sector = Awaited<ReturnType<typeof getSectors>>[number];

export const getSector = cache(async (l: Locale, slug: string) =>
  (await getSectors(l)).find((s) => s.slug === slug),
);

export const getPage = cache(async (l: Locale, slug: string) => {
  const own = l === 'ar' ? await arabic().collections.pages.read(slug) : null;
  const page = own ?? localisePage(l, slug, await must(readerFor(l).collections.pages.read(slug), `page "${slug}"`));
  return {
    ...page,
    /** A section by its ID. Returns undefined if an editor has removed it, so layouts can skip it. */
    section: (id: string) => page.sections.find((s) => s.id === id),
  };
});
export type Section = NonNullable<ReturnType<Awaited<ReturnType<typeof getPage>>['section']>>;

export const getDocuments = cache(async (l: Locale) => {
  const all = await readerFor(l).collections.documents.all();
  return all
    .filter(({ entry }) => entry.published)
    .map(({ slug, entry }) => {
      // Prefer a file in public/documents; fall back to the old site until it has been migrated.
      const local = entry.file || `/documents/${slug}.pdf`;
      const hasLocal = existsSync(path.join(process.cwd(), 'public', local));
      return { slug, title: entry.title, category: entry.category, summary: entry.summary, date: entry.date,
        order: entry.order ?? 99, href: hasLocal ? local : entry.legacyUrl, ...translationFor(l)?.documents?.[slug] };
    })
    .filter((d) => d.href)
    .sort((a, b) => a.order - b.order);
});
export type SiteDocument = Awaited<ReturnType<typeof getDocuments>>[number];

/** The parts of a sector that client components need. Keeps the rest out of the page payload. */
export const toSectorOption = (s: Sector) => ({
  slug: s.slug,
  name: s.name,
  information: [...s.information],
  fields: s.inquiryFields.map((f) => ({ id: f.id, label: f.label, type: f.type, options: [...f.options] })),
});
export type SectorOption = ReturnType<typeof toSectorOption>;
