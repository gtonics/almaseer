import Page, { generateMetadata as metadata } from '../../[lang]/contact/page';

/** The Arabic version. Its text is in content/ar. */
const props = { params: Promise.resolve({ lang: 'ar' }), searchParams: Promise.resolve({}) };
export const generateMetadata = () => metadata(props);
export default function Arabic() { return <Page {...props} />; }
