/**
 * The inquiry guide. It is a fixed decision tree that points visitors to a department. It does not
 * assess risk, recommend cover or produce prices, and it should stay that way.
 */
export type Client = 'iraqi' | 'international' | 'individual';
export type Need = 'operations' | 'build' | 'claims' | 'people' | 'property' | 'transport' | 'new';
export type Detail = string;

export const clientOptions: { value: Client; label: string }[] = [
  { value: 'iraqi', label: 'An Iraqi company or organisation' },
  { value: 'international', label: 'An international company working in Iraq' },
  { value: 'individual', label: 'An individual' },
];

export const needOptions: { value: Need; label: string }[] = [
  { value: 'operations', label: 'Oil, gas or renewable energy operations' },
  { value: 'build', label: 'A construction or installation project, or plant' },
  { value: 'claims', label: 'Claims that others could bring against us' },
  { value: 'people', label: 'People: health, accidents or travel' },
  { value: 'property', label: 'Buildings and their contents' },
  { value: 'transport', label: 'Vehicles, or goods in transit' },
  { value: 'new', label: 'A risk that existing policies do not cover' },
];

const contract = {
  question: 'Does a contract set your insurance requirements?',
  options: [
    { value: 'yes', label: 'Yes, there is a contract or tender' },
    { value: 'no', label: 'No' },
    { value: 'unsure', label: 'Not sure' },
  ],
};

export const detailFor = (need: Need) =>
  need === 'people'
    ? {
        question: 'What kind of protection do they need?',
        options: [
          { value: 'health', label: 'Private healthcare for a group of employees' },
          { value: 'accident', label: 'Cover for accidents at work or at any time' },
          { value: 'travel', label: 'Cover for business or personal travel' },
        ],
      }
    : contract;

export function resolveGuide(client: Client, need: Need, detail: Detail): { slug: string; notes: string[] } {
  const slugs: Record<Exclude<Need, 'people'>, string> = {
    operations: 'energy', build: 'construction', claims: 'liability', property: 'commercial-property',
    transport: 'transportation', new: 'research-development',
  };
  const slug = need === 'people' ? (detail === 'health' ? 'private-medical' : 'personal-accident-travel') : slugs[need];
  const notes: string[] = [];
  if (need !== 'people' && detail === 'yes') notes.push('Send the insurance clauses from your contract, or the whole contract if you can. We can sign a non-disclosure agreement first.');
  if (need !== 'people' && detail === 'unsure') notes.push('If you have signed a contract for this work, check it for insurance and indemnity clauses, or send it to us with your inquiry.');
  if (client === 'international') notes.push('Tell us whether you have a global programme, and whether reinsurance is already in place.');
  if (client === 'individual' && slug === 'private-medical') notes.push('Private medical plans are for groups of at least five employees. We cannot cover individuals.');
  if (client === 'individual' && slug === 'transportation') notes.push('Motor cover is for two or more vehicles.');
  return { slug, notes };
}
