import type { FilmName } from './live/films';
import { ButtonLink, Photo } from './ui';

type Door = { name: string; text: string; points: readonly string[]; action: string; href: string; image: string; film?: FilmName };

/** Two ways into the site, side by side: a clear picture with its text underneath. The whole block leads to the page. */
export function AudienceDoors({ doors }: { doors: readonly Door[] }) {
  return (
    <div className="grid gap-x-8 gap-y-18 md:grid-cols-2 lg:gap-x-10">
      {doors.map((d) => (
        <article key={d.href} className="group relative flex flex-col items-start">
          <Photo src={d.image} film={d.film} sizes="(min-width: 768px) max(50vw, 48rem), 100vw" className="aspect-3/2 w-full" />
          <h3 className="mt-8 text-[clamp(1.875rem,1.3rem+1.9vw,3rem)] font-[560] leading-[1.06] tracking-[-0.025em] [font-stretch:112%]">{d.name}</h3>
          <p className="mt-4 max-w-[44ch] text-lead text-slate">{d.text}</p>
          <ul className="mb-9 mt-6 space-y-1.5 font-semibold">{d.points.map((x) => <li key={x}>{x}</li>)}</ul>
          <ButtonLink href={d.href} className="mt-auto after:absolute after:inset-0 group-hover:bg-blue-deep">{d.action}</ButtonLink>
        </article>
      ))}
    </div>
  );
}
