import { filmFor } from '@/lib/scenes';
import { Picture } from './picture';

type Milestone = { title: string; text: string; image: string; position: string };

/** Each milestone is a tall moving picture. The one being pointed at takes more of the row. */
export function HistoryPanels({ heading, items }: { heading: string; items: readonly Milestone[] }) {
  return (
    <section id="history" className="on-dark bg-midnight text-white">
      <div className="wrap pb-12 pt-[clamp(4.5rem,3rem+6vw,8.5rem)] lg:pb-16"><h2 className="text-title">{heading}</h2></div>
      <ol className="grid gap-1.5 px-1.5 pb-1.5 sm:grid-cols-2 lg:flex lg:h-[min(46rem,86svh)]">
        {items.map((i) => (
          <li key={i.title} className="relative isolate flex min-h-[24rem] min-w-0 flex-col justify-end overflow-hidden bg-navy p-6 transition-[flex-grow] duration-700 ease-out sm:min-h-[28rem] lg:min-h-0 lg:flex-1 lg:p-8 lg:hover:grow-[1.45] motion-reduce:transition-none">
            {i.image && <div className="absolute inset-0 -z-20"><Picture src={i.image} film={filmFor(i.image)} position={i.position} sizes="(min-width: 64rem) 80vw, (min-width: 40rem) 90vw, 180vw" quality={80} /></div>}
            <div className="absolute inset-0 -z-10 bg-linear-to-t from-midnight/95 from-4% via-midnight/72 via-42% to-midnight/5 to-85%" />
            <h3 className="text-[clamp(4rem,2.6rem+3.6vw,6.5rem)] font-[560] leading-[0.84] tracking-[-0.05em] tabular-nums">{i.title}</h3>
            {/* A fixed measure and height keep the words still while the panel widens. */}
            <p className="mt-5 max-w-[19rem] text-lead lg:min-h-49 xl:min-h-41 2xl:min-h-33 lg:w-[clamp(12.5rem,19vw,19rem)]">{i.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
