import { LiveField } from './live/live-field';
import { ButtonLink, TextLink } from './ui';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getPage, type Sector } from '@/lib/content';

/** Claims on a solution page: how this cover is handled, then the points that every solution shares, edited once under Pages, Claims. */
export async function ClaimsSection({ locale, claims }: { locale: Locale; claims: Sector['claims'] }) {
  const shared = (await getPage(locale, 'claims')).section('solutions');
  if (!shared) return null;
  const d = t(locale);
  const to = (p: string) => localePath(locale, p);
  const [adjusters, ...rest] = shared.items;
  const items = [...claims.items, ...(claims.adjusters && adjusters ? [adjusters] : []), ...rest];
  return (
    <section id="claims" className="on-dark band relative isolate overflow-clip bg-midnight text-white">
      <LiveField />
      <div className="wrap grid gap-x-14 gap-y-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="max-w-[12ch] text-title">{shared.heading}</h2>
          <p className="mt-6 max-w-[40ch] text-lead text-steel">{shared.body}</p>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
            <ButtonLink href={to('/claims#report')} tone="accent">{d.claim.report}</ButtonLink>
            <TextLink href={to('/claims')} className="text-lg">{d.cta.claims}</TextLink>
          </div>
        </div>
        <dl className="space-y-10 lg:col-span-7">
          {items.map((i, n) => (
            <div key={i.title}>
              <dt className="text-[clamp(1.375rem,1.1rem+1.1vw,2rem)] font-[560] leading-[1.15] tracking-[-0.015em] [font-stretch:112%]">{i.title}</dt>
              <dd className="mt-2.5 max-w-[56ch] text-lead text-steel">{i.text}</dd>
              {n === items.length - 1 && <dd className="mt-4"><TextLink href={to('/claims#cover')}>{d.sector.reduceClaim}</TextLink></dd>}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
