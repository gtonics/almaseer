import { ButtonLink, Photo, TextLink } from './ui';
import { ShareFigures } from './share-figures';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getStory, type Section } from '@/lib/content';
import { filmFor } from '@/lib/scenes';

/** The company's major line. The homepage shows its weight in the economy. Other pages give words of their own, for their own readers. */
export async function OilGasFeature({ locale, section, image }: { locale: Locale; section?: Section; image?: string }) {
  const story = await getStory(locale);
  const d = t(locale);
  const src = image ?? story.featureImage;
  const page = localePath(locale, '/insurance-solutions/oil-and-gas');
  return (
    <section id="oil-and-gas" className="on-dark grid bg-midnight text-white lg:grid-cols-12">
      <Photo src={src} film={filmFor(src)} sizes="(min-width: 1024px) 45vw, 100vw" position={image ? undefined : '24% 50%'} className="aspect-square lg:col-span-5 lg:aspect-auto lg:min-h-[52rem]" />
      <div className="flex flex-col justify-center px-[clamp(1.25rem,5vw,6rem)] py-18 lg:col-span-7 lg:py-28">
        <h2 className="max-w-[17ch] rtl:max-w-[20ch] text-[clamp(2.5rem,1.4rem+3.4vw,4.75rem)] leading-[0.99] tracking-[-0.032em]">{section?.heading ?? story.featureHeading}</h2>
        <p className="mt-8 max-w-[50ch] text-lead text-steel">{section?.body ?? story.featureText}</p>
        {section ? (
          <dl className="mt-12 grid gap-x-8 gap-y-7 sm:grid-cols-3">
            {section.items.map((i) => <div key={i.title}><dt className="text-xl font-semibold leading-snug [font-stretch:108%]">{i.title}</dt><dd className="mt-2 text-steel">{i.text}</dd></div>)}
          </dl>
        ) : story.featureFigures.length > 0 && (
          <div className="mt-12"><ShareFigures source={story.featureSource} lead={story.featureLead} figures={story.featureFigures.map((f) => ({ value: f.value ?? 0, label: f.label }))} /></div>
        )}
        <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-5">
          <ButtonLink href={page} tone="accent">{d.cta.oilGas}</ButtonLink>
          <TextLink href={`${page}#inquiry`} className="text-lg">{d.cta.oilGasAsk}</TextLink>
        </div>
      </div>
    </section>
  );
}
