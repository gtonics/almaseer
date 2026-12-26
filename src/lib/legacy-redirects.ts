import type { Redirect } from 'next/dist/lib/load-custom-routes';

/** Old WordPress addresses, all served from "/" with a query string, mapped to the new pages. */
const pageIds: Record<string, string> = {
  '4257': '/about', '6199': '/about#message', '4259': '/about#advisory', '2180': '/about', '1887': '/',
  '6201': '/services', '8917': '/insurance-solutions', '4268': '/services#risk-management', '7322': '/claims',
  '4261': '/corporate-governance', '9580': '/corporate-governance#structure', '8960': '/corporate-governance#structure',
  '8962': '/corporate-governance#solvency', '8945': '/about#people', '5532': '/key-facts', '111': '/faqs',
  '5298': '/international-businesses', '5293': '/iraqi-businesses', '105': '/contact', '9528': '/insurance-solutions',
};

const s = (slug: string) => `/insurance-solutions/${slug}`;

const sectors: Record<string, string> = {
  energy: s('energy'), construction: s('construction'), liability: s('liability'),
  'pa-travel': s('personal-accident-travel'), property: s('commercial-property'),
  transportation: s('transportation'), 'private-medical-and-health': s('private-medical'),
  'research-and-development': s('research-development'),
};

const posts: Record<string, string> = {
  '8861': s('transportation'), '6082': s('transportation'), '8812': s('personal-accident-travel'),
  '6598': s('personal-accident-travel'), '7472': s('commercial-property'), '6433': s('private-medical'),
  '6088': s('liability'), '5912': s('energy'), '5645': s('energy'), '5660': s('construction'), '5652': s('construction'),
};

const from = (key: string, map: Record<string, string>): Redirect[] =>
  Object.entries(map)
    .filter(([, destination]) => destination !== '/')
    .map(([value, destination]) => ({
      source: '/',
      has: [{ type: 'query' as const, key, value }],
      destination,
      permanent: true,
    }));

export const legacyRedirects: Redirect[] = [
  ...from('page_id', pageIds),
  ...from('instive-insurance', sectors),
  ...from('p', posts),
];
