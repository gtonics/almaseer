import Link from 'next/link';
import { Picture } from './picture';
import { filmFor } from '@/lib/scenes';
import type { Branch } from '@/lib/sector-tree';

/** The pages under a sector, side by side. The first is the major one, so it takes more of the screen. */
export function BranchDoors({ branches, action, href }: { branches: readonly Branch[]; action: string; href: (id: string) => string }) {
  return (
    <div className="flex flex-col gap-1.5 lg:h-[min(48rem,88svh)] lg:flex-row">
      {branches.map((b, i) => (
        <Link key={b.id} id={b.id} href={href(b.id)}
          className={`on-dark group relative isolate flex min-h-[30rem] min-w-0 flex-col justify-end overflow-hidden bg-midnight px-[clamp(1.25rem,5vw,6rem)] py-10 text-white focus-visible:-outline-offset-6 lg:min-h-0 lg:py-14 ${i ? 'lg:flex-[2]' : 'lg:flex-[3]'}`}>
          <span className="absolute inset-0 -z-20"><Picture src={b.image} film={filmFor(b.image)} position={b.position} sizes="(min-width: 1024px) max(62vw, 90rem), 178vw" quality={80} /></span>
          <span className="absolute inset-0 -z-10 bg-linear-to-t from-midnight/95 from-5% via-midnight/66 via-50% to-midnight/5" />
          <h3 className={`leading-[0.96] tracking-[-0.035em] ${i ? 'text-[clamp(2.5rem,1.4rem+3vw,4.5rem)]' : 'text-[clamp(2.75rem,1rem+5.6vw,6.5rem)]'}`}>{b.name}</h3>
          <span className="mt-5 block max-w-[40ch] text-lead">{b.text}</span>
          <span className="mt-8 inline-flex min-h-12 items-center self-start bg-lime px-6 font-semibold text-midnight transition-colors duration-300 group-hover:bg-white">{action}<span className="sr-only">: {b.name}</span></span>
        </Link>
      ))}
    </div>
  );
}
