import type { getCompany, Sector } from './content';
import { absolute, siteUrl } from './seo';
import { localePath, type Locale } from '@/i18n/config';

type Company = Awaited<ReturnType<typeof getCompany>>;
const orgId = `${siteUrl}/#organization`;

export const organizationSchema = (c: Company) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['Organization', 'FinancialService'],
      '@id': orgId,
      name: c.legalName,
      alternateName: ['Al Maseer Insurance', 'Almaseer', 'المصير للتأمين'],
      url: siteUrl,
      logo: absolute('/logo.svg'),
      image: absolute('/share-almaseer.jpg'),
      foundingDate: c.founded,
      email: c.email,
      telephone: [c.phonePrimary, c.phoneSecondary].filter(Boolean),
      address: {
        '@type': 'PostalAddress',
        streetAddress: c.addressLines.slice(0, -1).join(', '),
        addressLocality: 'Baghdad',
        addressCountry: 'IQ',
      },
      geo: { '@type': 'GeoCoordinates', latitude: c.latitude, longitude: c.longitude },
      areaServed: { '@type': 'Country', name: 'Iraq' },
      identifier: { '@type': 'PropertyValue', name: `${c.regulator} licence`, value: c.licenceNumber },
      sameAs: [c.linkedin, c.facebook, c.instagram, c.x].filter(Boolean),
    },
    { '@type': 'WebSite', '@id': `${siteUrl}/#website`, url: siteUrl, name: c.legalName, publisher: { '@id': orgId } },
  ],
});

export const sectorSchema = (s: Sector, locale: Locale) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: s.name,
  serviceType: s.name,
  description: s.summary,
  url: absolute(localePath(locale, `/insurance-solutions/${s.slug}`)),
  provider: { '@id': orgId },
  areaServed: { '@type': 'Country', name: 'Iraq' },
  audience: { '@type': 'BusinessAudience', audienceType: s.audiences.join(', ') },
});

export const faqSchema = (faqs: readonly { question: string; answer: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.question,
    acceptedAnswer: { '@type': 'Answer', text: f.answer },
  })),
});

export const breadcrumbSchema = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: i.name, item: absolute(i.path) })),
});
