import type { ReactNode } from 'react';
import type { FilmName } from './live/films';
import { MotionToggle } from './live/motion-toggle';
import { Picture } from './picture';
import type { Dictionary } from '@/i18n';

/** One film, one offer, one next step. Everything else waits for the scroll. */
export function Hero({ heading, intro, image, position, film, motion, children }: {
  heading: string; intro: string; image: string; position?: string; film?: FilmName; motion: Dictionary['motion']; children: ReactNode;
}) {
  return (
    <section className="on-dark relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-midnight text-white">
      <div className="absolute inset-0 -z-20">
        <Picture src={image} film={film} position={position} preload fetchPriority="high" quality={80} sizes="max(100vw, 178vh)" />
      </div>
      <div className="absolute inset-x-0 bottom-0 -z-10 h-[85%] bg-linear-to-t from-midnight from-8% via-midnight/72 via-50% to-transparent" />
      <div className="wrap pb-14 pt-32 lg:pb-16">
        <h1 className="max-w-[13ch] text-[clamp(2.75rem,1rem+7.4vw,6rem)] leading-[0.98] lg:max-w-[22ch] lg:text-[clamp(4rem,6.1vw,6.9rem)] tracking-[-0.035em]">{heading}</h1>
        <div className="mt-8 grid items-end gap-x-12 gap-y-8 lg:mt-10 lg:grid-cols-12">
          <p className="max-w-[46ch] text-lead lg:col-span-7">{intro}</p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-5 lg:col-span-5 lg:justify-end lg:pe-14">{children}</div>
        </div>
      </div>
      <MotionToggle d={motion} compact className="absolute bottom-3 end-3 lg:bottom-14" />
    </section>
  );
}
