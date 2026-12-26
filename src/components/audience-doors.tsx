import Link from 'next/link';
import type { FilmName } from './live/films';
import { Picture } from './picture';

type Door = { name: string; text: string; points: readonly string[]; action: string; href: string; image: string; film?: FilmName };

/** The aircraft flies low in its frame. This lifts it clear of the words. */
const lift: Partial<Record<FilmName, { frame: string; position: string }>> = {
  aircraft: { frame: 'origin-center -translate-y-[24%] scale-150', position: '66% 50%' },
};

/** Two ways into the site, side by side. The one being pointed at takes more of the screen. */
export function AudienceDoors({ doors }: { doors: readonly Door[] }) {
  return (
    <div className="flex flex-col gap-1.5 p-1.5 lg:h-[min(52rem,92svh)] lg:flex-row">
      {doors.map((d) => (
        <Link key={d.href} href={d.href}
          className="on-dark group relative isolate flex min-h-[40rem] min-w-0 flex-col justify-end overflow-hidden bg-midnight p-5 text-white transition-[flex-grow] duration-700 ease-out focus-visible:-outline-offset-6 sm:p-9 lg:min-h-0 lg:flex-1 lg:p-12 lg:hover:grow-[1.32] lg:focus-visible:grow-[1.32]">
          <span className={`absolute inset-0 -z-20 ${(d.film && lift[d.film]?.frame) || ''}`}><Picture src={d.image} film={d.film} position={d.film && lift[d.film]?.position} sizes="(min-width: 1024px) max(90vw, 130rem), 240vw" quality={80} /></span>
          <span className="absolute inset-0 -z-10 bg-linear-to-t from-midnight/95 from-4% via-midnight/76 via-60% to-transparent lg:via-midnight/66 lg:via-50% lg:to-85%" />
          <span className="block max-w-[9ch] text-[clamp(2.75rem,1.4rem+4.4vw,6rem)] font-[560] leading-[0.96] tracking-[-0.035em] [font-stretch:112%]">{d.name}</span>
          <span className="mt-6 block max-w-[36ch] text-lead">{d.text}</span>
          <span className="mt-6 block max-w-[36ch] space-y-1.5 font-semibold">{d.points.map((x) => <span key={x} className="block">{x}</span>)}</span>
          <span className="mt-9 inline-flex min-h-12 items-center self-start bg-lime px-6 font-semibold text-midnight transition-colors duration-300 group-hover:bg-white">{d.action}</span>
        </Link>
      ))}
    </div>
  );
}
