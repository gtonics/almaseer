import { config, collection, singleton, fields, type LocalConfig, type GitHubConfig } from '@keystatic/core';

const repo = process.env.NEXT_PUBLIC_KEYSTATIC_REPO as `${string}/${string}` | undefined;

export const storage: LocalConfig['storage'] | GitHubConfig['storage'] = repo
  ? { kind: 'github', repo }
  : { kind: 'local' };

const short = (label: string, description?: string) => fields.text({ label, description });
const long = (label: string, description?: string) => fields.text({ label, description, multiline: true });
const required = (label: string, description?: string) => fields.text({ label, description, validation: { isRequired: true } });

const picture = (folder: 'sectors' | 'pages') =>
  fields.image({
    label: 'Picture',
    description: 'Landscape, at least 1800 pixels wide',
    directory: `public/images/${folder}`,
    publicPath: `/images/${folder}/`,
  });

const textItems = (label: string) =>
  fields.array(fields.object({ title: required('Title'), text: long('Text') }), {
    label,
    itemLabel: (p) => p.fields.title.value,
  });

const lines = (label: string) =>
  fields.array(fields.text({ label: 'Line' }), { label, itemLabel: (p) => p.value });

const faqs = fields.array(
  fields.object({ question: required('Question'), answer: long('Answer') }),
  { label: 'Frequently asked questions', itemLabel: (p) => p.fields.question.value },
);

const chartPhoto = () => short('Company structure photo', 'Path in the public folder, square, at least 256 pixels. Without one, the initials are shown');
const people = (label: string) =>
  fields.array(fields.object({ name: required('Name'), role: required('Role'), photo: short('Photo', 'Path in the public folder. Without one, the initials are shown'), chartPhoto: chartPhoto(), reportsTo: short('Reports to', 'The exact name of a person above. Used on the Company Structure page'), bio: long('Biography') }), {
    label,
    itemLabel: (p) => p.fields.name.value,
  });

const seo = {
  seoTitle: short('Search title', 'Up to about 60 characters'),
  seoDescription: long('Search description', 'Up to about 155 characters'),
};

/** Builds the content model for one locale, so that Arabic uses the same structure as English. */
export function contentFor<L extends string>(locale: L) {
  const base = `content/${locale}` as const;
  return {
    collections: {
      sectors: collection({
        label: 'Insurance sectors',
        slugField: 'name',
        path: `${base}/sectors/*`,
        format: { data: 'yaml' },
        columns: ['order'],
        schema: {
          name: fields.slug({ name: { label: 'Name' } }),
          shortName: required('Short name'),
          parent: short('Belongs to', 'Leave empty for one of the eight sectors. For a page under another sector, its ID, for example energy'),
          order: fields.integer({ label: 'Order', defaultValue: 99 }),
          image: picture('sectors'),
          imagePosition: short('Picture focus', 'CSS position, for example 50% 60%'),
          summary: long('Summary', 'Shown on cards and in the menu'),
          headline: required('Page heading'),
          intro: long('Introduction'),
          audienceLead: long('Who it is for'),
          covers: textItems('What the solution covers'),
          risks: lines('Relevant business risks'),
          considerations: textItems('Key considerations'),
          audiences: lines('Industries and businesses that may benefit'),
          information: lines('Information to have ready'),
          limits: fields.object(
            {
              show: fields.checkbox({ label: 'Show indicative limits', defaultValue: false }),
              rows: fields.array(fields.object({ label: required('Cover'), value: required('Range') }), {
                label: 'Limits',
                itemLabel: (p) => p.fields.label.value,
              }),
            },
            { label: 'Indicative limits' },
          ),
          support: textItems('Supporting information'),
          claims: fields.object(
            {
              items: textItems('How claims for this cover are handled'),
              adjusters: fields.checkbox({ label: 'Mention independent loss adjusters', defaultValue: true }),
            },
            { label: 'Claims', description: 'The rest of this section is shared by all sectors. Edit it under Pages, Claims' },
          ),
          notes: textItems('Good to know, shown under who it is for'),
          keyFacts: fields.array(fields.relationship({ label: 'Key facts page', collection: 'keyFacts' }), {
            label: 'Key facts',
            description: 'Shown above the questions, in this order. Leave empty to hide the section.',
            itemLabel: (p) => p.value ?? 'Choose a page',
          }),
          faqs,
          inquiryFields: fields.array(
            fields.object({
              id: required('ID (letters only, unique)'),
              label: required('Question'),
              type: fields.select({
                label: 'Type',
                options: [
                  { label: 'Text', value: 'text' },
                  { label: 'Choice', value: 'select' },
                ],
                defaultValue: 'text',
              }),
              options: lines('Choices'),
            }),
            { label: 'Extra inquiry form questions', itemLabel: (p) => p.fields.label.value },
          ),
          documents: fields.array(fields.relationship({ label: 'Document', collection: 'documents' }), {
            label: 'Documents',
            itemLabel: (p) => p.value ?? '',
          }),
          related: fields.array(fields.relationship({ label: 'Sector', collection: 'sectors' }), {
            label: 'Related sectors',
            itemLabel: (p) => p.value ?? '',
          }),
          ...seo,
          keywords: long('Search words', 'Extra words that should find this page in the site search'),
        },
      }),
      keyFacts: collection({
        label: 'Key facts',
        slugField: 'name',
        path: `${base}/key-facts/*`,
        columns: ['order'],
        format: { data: 'yaml' },
        schema: {
          name: fields.slug({ name: { label: 'Name' } }),
          order: fields.integer({ label: 'Order', defaultValue: 99 }),
          sector: fields.relationship({ label: 'Insurance sector', collection: 'sectors', validation: { isRequired: true } }),
          intro: long('Introduction'),
          sections: fields.array(
            fields.object({ heading: required('Heading'), text: long('Text'), points: lines('Points'), rows: textItems('Terms and explanations') }),
            { label: 'Sections', itemLabel: (p) => p.fields.heading.value },
          ),
          ...seo,
        },
      }),
      pages: collection({
        label: 'Pages',
        slugField: 'title',
        path: `${base}/pages/*`,
        format: { data: 'yaml' },
        schema: {
          title: fields.slug({ name: { label: 'Page name' } }),
          heading: required('Page heading'),
          intro: long('Introduction'),
          image: picture('pages'),
          ...seo,
          sections: fields.array(
            fields.object({
              id: fields.text({ label: 'Section ID', description: 'Used by the page layout. Do not change.' }),
              heading: short('Heading'),
              body: long('Text', 'Leave an empty line between paragraphs'),
              image: short('Picture', 'Path in the public folder. Used by the Chief Executive Officer’s message'),
              items: textItems('Items'),
            }),
            { label: 'Sections', itemLabel: (p) => p.fields.heading.value || p.fields.id.value },
          ),
        },
      }),
      documents: collection({
        label: 'Documents',
        slugField: 'title',
        path: `${base}/documents/*`,
        format: { data: 'yaml' },
        columns: ['category', 'published'],
        schema: {
          title: fields.slug({ name: { label: 'Title' } }),
          category: fields.select({
            label: 'Category',
            options: [
              { label: 'Company policy', value: 'policy' },
              { label: 'Key facts', value: 'key-facts' },
              { label: 'Form to fill in', value: 'form' },
            ],
            defaultValue: 'policy',
          }),
          summary: long('Summary'),
          date: short('Date'),
          file: short('File', 'Path in the public folder, for example /documents/charter.pdf'),
          legacyUrl: short('Old website address', 'Used until the file has been added'),
          published: fields.checkbox({ label: 'Show on the website', defaultValue: false }),
          order: fields.integer({ label: 'Order', defaultValue: 99 }),
        },
      }),
    },
    singletons: {
      company: singleton({
        label: 'Company details',
        path: `${base}/company`,
        format: { data: 'yaml' },
        schema: {
          legalName: required('Company name'),
          email: required('Email'),
          phonePrimary: required('Main telephone'),
          phoneSecondary: short('Second telephone'),
          addressLines: lines('Address'),
          latitude: short('Latitude'),
          longitude: short('Longitude'),
          mapsUrl: fields.url({ label: 'Google Maps link' }),
          hoursDays: short('Opening days'),
          hoursTime: short('Opening hours'),
          opensAt: short('Opens at', '24-hour Baghdad time, for example 08:30. Used for the live office-hours note'),
          closesAt: short('Closes at', 'For example 15:00'),
          closedDay: fields.select({
            label: 'Closed on', defaultValue: '5',
            options: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((label, i) => ({ label, value: String(i) })),
          }),
          licenceNumber: short('Licence number'),
          licensedSince: short('Licensed since'),
          founded: short('Founded'),
          regulator: short('Regulator'),
          whatsappEnabled: fields.checkbox({ label: 'Show WhatsApp button', defaultValue: false }),
          whatsappNumber: short('WhatsApp number', 'With country code, digits only'),
          facebook: fields.url({ label: 'Facebook' }),
          x: fields.url({ label: 'X' }),
          linkedin: fields.url({ label: 'LinkedIn' }),
          instagram: fields.url({ label: 'Instagram' }),
          disclaimer: long('Footer disclaimer'),
        },
      }),
      facts: singleton({
        label: 'Key facts table',
        path: `${base}/facts`,
        format: { data: 'yaml' },
        schema: {
          rows: fields.array(fields.object({ label: required('Fact'), value: required('Detail') }), {
            label: 'Facts',
            itemLabel: (p) => p.fields.label.value,
          }),
        },
      }),
      story: singleton({
        label: 'Homepage story and example project',
        path: `${base}/story`,
        format: { data: 'yaml' },
        schema: {
          doorsHeading: required('Who we insure: heading'),
          doorsBody: long('Who we insure: text'),
          doors: fields.array(
            fields.object({
              name: short('Name'),
              text: long('Text'),
              points: fields.array(short('Point'), { label: 'Points', itemLabel: (p) => p.value }),
              action: short('Button'),
              path: short('Page to open', 'For example /iraqi-businesses'),
              image: short('Picture', 'Path in the public folder'),
            }),
            { label: 'Who we insure', itemLabel: (p) => p.fields.name.value },
          ),
          featureHeading: required('Oil & Gas highlight: heading', 'Shown on the homepage, Iraqi Businesses and International Businesses'),
          featureText: long('Oil & Gas highlight: text'),
          featureImage: short('Oil & Gas highlight: picture', 'Path in the public folder'),
          featureSource: short('Oil & Gas highlight: source of the figures', 'Name the source and the year'),
          featureLead: short('Oil & Gas highlight: line above the figures'),
          featureFigures: fields.array(
            fields.object({
              value: fields.number({ label: 'Percent', validation: { isRequired: true, min: 0, max: 100 } }),
              label: short('What it is a share of'),
            }),
            { label: 'Oil & Gas highlight: figures', itemLabel: (p) => `${p.fields.value.value ?? ''}% ${p.fields.label.value}` },
          ),
          journeyHeading: required('Journey: heading'),
          journeyBody: long('Journey: text', 'Says that this is an example'),
          stages: fields.array(
            fields.object({
              place: short('Place'),
              title: short('Cover'),
              text: long('Text'),
              sector: short('Sector to link to'),
              image: short('Picture', 'Path in the public folder'),
            }),
            { label: 'Stages', itemLabel: (p) => p.fields.place.value },
          ),
        },
      }),
      market: singleton({
        label: 'Market share',
        path: `${base}/market`,
        format: { data: 'yaml' },
        schema: {
          show: fields.checkbox({ label: 'Show on the website', defaultValue: false }),
          share: fields.number({ label: 'Share of the market, in percent', step: 0.01, validation: { min: 0, max: 100 } }),
          heading: required('Heading'),
          text: long('Text', 'State the period and what is being measured'),
          source: required('Source'),
        },
      }),
      people: singleton({
        label: 'People',
        path: `${base}/people`,
        format: { data: 'yaml' },
        schema: {
          leadership: people('Leadership'), advisory: people('Advisory board'),
          teams: fields.array(
            fields.object({
              name: required('Team'),
              people: fields.array(fields.object({ name: required('Name'), role: required('Role'), chartPhoto: chartPhoto(), reportsTo: short('Reports to', 'The exact name of a person above. Used on the Company Structure page') }), { label: 'People', itemLabel: (p) => p.fields.name.value }),
            }),
            { label: 'Teams', itemLabel: (p) => p.fields.name.value },
          ),
        },
      }),
      generalFaqs: singleton({
        label: 'General FAQs',
        path: `${base}/general-faqs`,
        format: { data: 'yaml' },
        schema: { faqs },
      }),
    },
  };
}

const arabic = contentFor('ar').collections;
const site = contentFor('en');

export default config({
  storage,
  ui: {
    brand: { name: 'Almaseer Insurance' },
    navigation: {
      Content: ['pages', 'sectors', 'keyFacts', 'documents'],
      Arabic: ['arabicPages', 'arabicSectors'],
      Company: ['company', 'facts', 'story', 'market', 'people', 'generalFaqs'],
    },
  },
  collections: {
    ...site.collections,
    arabicPages: { ...arabic.pages, label: 'Arabic pages' },
    arabicSectors: { ...arabic.sectors, label: 'Arabic insurance sectors' },
  },
  singletons: site.singletons,
});
