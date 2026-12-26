/**
 * The inquiry guide. It is a fixed decision tree that points visitors to a department. It does not
 * assess risk, recommend cover or produce prices, and it should stay that way. Its words are in src/i18n, under "guide".
 */
export const clients = ['iraqi', 'international', 'individual'] as const;
export const needs = ['operations', 'build', 'claims', 'people', 'property', 'transport', 'new'] as const;
const contract = ['yes', 'no', 'unsure'] as const;
const protection = ['health', 'accident', 'travel'] as const;
export type Client = (typeof clients)[number];
export type Need = (typeof needs)[number];
export type Detail = (typeof contract)[number] | (typeof protection)[number];
export type Note = 'contract' | 'unsure' | 'programme' | 'group' | 'fleet';

export const detailFor = (need: Need) =>
  need === 'people' ? { question: 'people' as const, options: protection } : { question: 'contract' as const, options: contract };

export function resolveGuide(client: Client, need: Need, detail: Detail): { slug: string; notes: Note[] } {
  const slugs: Record<Exclude<Need, 'people'>, string> = {
    operations: 'energy', build: 'construction', claims: 'liability', property: 'commercial-property',
    transport: 'transportation', new: 'research-development',
  };
  const slug = need === 'people' ? (detail === 'health' ? 'private-medical' : 'personal-accident-travel') : slugs[need];
  const notes: Note[] = [];
  if (detail === 'yes') notes.push('contract');
  if (detail === 'unsure') notes.push('unsure');
  if (client === 'international') notes.push('programme');
  if (client === 'individual' && slug === 'private-medical') notes.push('group');
  if (client === 'individual' && slug === 'transportation') notes.push('fleet');
  return { slug, notes };
}
