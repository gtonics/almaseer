import type { Metadata } from 'next';
import { ButtonLink } from '@/components/ui';
import { LiveField } from '@/components/live/live-field';
import { t } from '@/i18n';
import { defaultLocale, localePath } from '@/i18n/config';

export const metadata: Metadata = { title: 'Page not found | Al Maseer Insurance', robots: { index: false } };

export default function NotFound() {
  const d = t(defaultLocale);
  const to = (p: string) => localePath(defaultLocale, p);
  return (
    <div className="on-dark relative isolate overflow-clip flex min-h-[80svh] flex-col justify-end bg-midnight text-white">
          <LiveField />
      <div className="wrap pb-24 pt-44">
        <h1 className="text-title">{d.notFound.title}</h1>
        <p className="mt-6 max-w-[56ch] text-lead text-steel">{d.notFound.text}</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <ButtonLink href={to('/insurance-solutions')} tone="accent">{d.nav.solutions}</ButtonLink>
          <ButtonLink href={to('/contact')} tone="outline">{d.cta.contact}</ButtonLink>
        </div>
      </div>
    </div>
  );
}
