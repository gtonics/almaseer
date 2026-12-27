import { FilmBand } from './blocks';
import { ButtonLink } from './ui';
import { getCompany, type Section } from '@/lib/content';
import { localePath, type Locale } from '@/i18n/config';
import { t } from '@/i18n';

/** Closing invitation. The words and the film belong to the page. The next step is Contact Us unless the page gives another. */
export async function CtaBand({ locale, section, image, label, href }: { locale: Locale; section?: Section; image?: string | null; label?: string; href?: string }) {
  if (!section) return null;
  const c = await getCompany(locale);
  const d = t(locale);
  return (
    <FilmBand image={image} shade="foot" className="flex min-h-[78svh] flex-col justify-end">
      <div className="wrap pb-16 pt-40 lg:pb-22">
        <h2 className="max-w-[16ch] text-[clamp(2.5rem,1.2rem+5.2vw,6rem)] leading-[1] tracking-[-0.03em]">{section.heading}</h2>
        <div className="mt-9 grid items-end gap-x-12 gap-y-8 lg:grid-cols-12">
          <p className="max-w-[50ch] text-lead lg:col-span-7">{section.body}</p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-5 lg:col-span-5 lg:justify-end">
            <ButtonLink href={href ?? localePath(locale, '/contact')} tone="accent">{label ?? d.cta.discuss}</ButtonLink>
            <a href={`tel:${c.phonePrimary.replace(/\s/g, '')}`} className="link-line text-lg font-semibold"><bdi dir="ltr">{c.phonePrimary}</bdi></a>
          </div>
        </div>
      </div>
    </FilmBand>
  );
}
