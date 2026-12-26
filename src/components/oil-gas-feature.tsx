import { ButtonLink, Photo, TextLink } from './ui';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getSectors, getStory } from '@/lib/content';
import { filmFor } from '@/lib/scenes';

/** The company's major line, shown the same way on every page where it matters. The covers come from the Energy page. */
export async function OilGasFeature({ locale }: { locale: Locale }) {
  const [story, sectors] = await Promise.all([getStory(locale), getSectors(locale)]);
  const energy = sectors.find((s) => s.slug === 'energy');
  const branch = energy?.branches[0];
  if (!energy || !branch) return null;
  const d = t(locale);
  return (
    <section id="oil-and-gas" className="on-dark grid bg-midnight text-white lg:grid-cols-12">
      <Photo src={story.featureImage} film={filmFor(story.featureImage)} sizes="(min-width: 1024px) 45vw, 100vw" position="50% 30%" className="aspect-square lg:col-span-5 lg:aspect-auto lg:min-h-[52rem]" />
      <div className="flex flex-col justify-center px-[clamp(1.25rem,5vw,6rem)] py-18 lg:col-span-7 lg:py-28">
        <h2 className="max-w-[13ch] rtl:max-w-[17ch] text-[clamp(2.5rem,1.4rem+4vw,5.25rem)] leading-[0.99] tracking-[-0.032em]">{story.featureHeading}</h2>
        <p className="mt-8 max-w-[50ch] text-lead text-steel">{story.featureText}</p>
        <ul className="mt-11 grid gap-x-10 gap-y-3 sm:grid-cols-2">
          {branch.covers.slice(0, 4).map((c) => <li key={c.title} className="text-xl font-semibold leading-snug [font-stretch:108%] lg:text-2xl lg:leading-snug">{c.title}</li>)}
        </ul>
        <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-5">
          <ButtonLink href={localePath(locale, `/insurance-solutions/energy#${branch.id}`)} tone="accent">{d.cta.oilGas}</ButtonLink>
          <TextLink href={localePath(locale, '/insurance-solutions/energy#inquiry')} className="text-lg">{d.cta.oilGasAsk}</TextLink>
        </div>
      </div>
    </section>
  );
}
