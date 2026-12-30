import type { MetadataRoute } from 'next';
import { homeLocales, localePath, locales, translated } from '@/i18n/config';
import { getKeyFacts, getSectorSlugs } from '@/lib/content';
import { absolute } from '@/lib/seo';

const pages: [string, number][] = [
  ['/', 1], ['/insurance-solutions', 0.9], ['/iraqi-businesses', 0.8], ['/international-businesses', 0.8], ['/about', 0.7],
  ['/services', 0.8], ['/corporate-governance', 0.6], ['/corporate-governance/risk-management', 0.5], ['/corporate-governance/solvency', 0.5], ['/company-structure', 0.5], ['/key-facts', 0.6], ['/brokers-and-reinsurers', 0.7], ['/claims', 0.6], ['/contact', 0.8], ['/faqs', 0.5], ['/legal', 0.2],
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const all = await Promise.all(
    locales.map(async (l) => {
      const sectors = (await getSectorSlugs(l)).map((slug) => [`/insurance-solutions/${slug}`, 0.9] as [string, number]);
      const facts = (await getKeyFacts(l)).map((f) => [`/key-facts/${f.slug}`, 0.6] as [string, number]);
      return [...pages, ...sectors, ...facts].map(([path, priority]) => ({ url: absolute(localePath(l, path)), priority, changeFrequency: 'monthly' as const }));
    }),
  );
  const homes = homeLocales.flatMap((l) => ['/', ...translated[l]].map((path) => ({ url: absolute(localePath(l, path)), priority: 0.9, changeFrequency: 'monthly' as const })));
  return [...all.flat(), ...homes];
}
