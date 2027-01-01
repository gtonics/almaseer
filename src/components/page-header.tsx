import Link from 'next/link';
import type { ReactNode } from 'react';
import { LiveField } from './live/live-field';
import { framing } from './live/films';
import { MotionToggle } from './live/motion-toggle';
import { Picture } from './picture';
import { JsonLd } from './ui';
import { filmFor } from '@/lib/scenes';
import { localePath, type Locale } from '@/i18n/config';
import { t } from '@/i18n';
import { breadcrumbSchema } from '@/lib/schema-org';

type Crumb = { name: string; path: string };

export function PageHeader({ locale, crumbs, heading, intro, image, position, size = 'standard', children }: {
  locale: Locale; crumbs: Crumb[]; heading: string; intro?: string; image?: string | null; position?: string;
  size?: 'standard' | 'tall'; children?: ReactNode;
}) {
  const d = t(locale);
  const trail = [{ name: d.nav.home, path: '/' }, ...crumbs].map((c) => ({ ...c, path: localePath(locale, c.path) }));
  const film = filmFor(image);
  const height = size === 'tall' ? 'min-h-[min(54rem,92svh)]' : 'min-h-[min(46rem,82svh)]';
  return (
    <div className={`on-dark relative isolate flex flex-col justify-end overflow-hidden bg-midnight text-white ${image ? height : ''}`}>
      {!image && <LiveField />}
      {image && (
        <>
          <div className={`absolute inset-0 -z-20 ${(film && framing[film]) || ''}`}>
            <Picture src={image} film={film} position={position} preload fetchPriority="high" quality={80} sizes={size === 'tall' ? 'max(125vw, 98rem)' : 'max(125vw, 84rem)'} />
          </div>
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-midnight/92 via-midnight/78 to-midnight/40 lg:from-midnight/90 lg:via-midnight/70 lg:via-45% lg:to-transparent lg:to-88% lg:ltr:bg-linear-to-r lg:rtl:bg-linear-to-l" />
        </>
      )}
      <div className="wrap pb-14 pt-36 md:pb-20 md:pt-44">
        <nav aria-label={d.nav.breadcrumb} className="mb-7">
          <ol className="flex flex-wrap items-center gap-x-2 text-sm text-white">
            {trail.map((c, i) => (
              <li key={c.path} className="flex items-center gap-x-2">
                {i > 0 && <span aria-hidden="true">/</span>}
                {i === trail.length - 1 ? <span aria-current="page" className="text-white">{c.name}</span> : <Link href={c.path} className="-my-2 py-3 hover:underline">{c.name}</Link>}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className={heading.length < 48 ? 'max-w-[15ch] text-[clamp(2.5rem,1.2rem+4.9vw,5.75rem)] leading-[1] tracking-[-0.03em]' : 'max-w-[21ch] text-[clamp(2.25rem,1.35rem+3.3vw,4.5rem)] leading-[1.03]'}>{heading}</h1>
        {intro && <p className="mt-6 rtl:mt-8 max-w-[52ch] text-lead text-white">{intro}</p>}
        {children && <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">{children}</div>}
      </div>
      <MotionToggle d={d.motion} compact className="absolute bottom-3 end-3" />
      <JsonLd data={breadcrumbSchema(trail)} />
    </div>
  );
}
