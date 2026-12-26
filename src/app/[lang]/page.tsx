import { HomePage, homeMetadata } from '@/components/home-page';
import { defaultLocale } from '@/i18n/config';

export const generateMetadata = () => homeMetadata(defaultLocale);
export default function Page() { return <HomePage lang={defaultLocale} />; }
