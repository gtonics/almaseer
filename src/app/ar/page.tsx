import { HomePage, homeMetadata } from '@/components/home-page';

/** The Arabic homepage. Its words are in src/i18n/ar.ts. */
export const generateMetadata = () => homeMetadata('ar');
export default function Page() { return <HomePage lang="ar" />; }
