import Page, { generateMetadata as metadata } from '../../../[lang]/insurance-solutions/[slug]/page';
import { translated } from '@/i18n/config';

/** The Arabic solutions listed in src/i18n/config.ts. Their text is in content/ar. */
export const dynamicParams = false;
const base = '/insurance-solutions/';
export const generateStaticParams = () => translated.ar.filter((p) => p.startsWith(base)).map((p) => ({ slug: p.slice(base.length) }));

type Props = PageProps<'/ar/insurance-solutions/[slug]'>;
const arabic = (props: Props) => ({ params: props.params.then(({ slug }) => ({ lang: 'ar', slug })), searchParams: props.searchParams });
export const generateMetadata = (props: Props) => metadata(arabic(props));
export default function Arabic(props: Props) { return <Page {...arabic(props)} />; }
