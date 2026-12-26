import { HomePage, homeMetadata } from '@/components/home-page';

/** The Kurdish homepage. Its words are in src/i18n/ku.ts. */
export const generateMetadata = () => homeMetadata('ku');
export default function Page() { return <HomePage lang="ku" />; }
