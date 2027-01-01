import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import type { FilmName } from './live/films';
import { Picture } from './picture';

const buttonBase =
  'inline-flex min-h-12 items-center justify-center px-6 py-3 text-base font-semibold transition-colors duration-200 active:opacity-80';
const buttonTone = {
  primary: 'bg-blue text-white hover:bg-blue-deep',
  accent: 'bg-lime text-midnight hover:bg-white',
  outline: 'border border-steel/60 text-white hover:border-white hover:bg-white hover:text-midnight',
  outlineDark: 'border border-ink/30 text-ink hover:border-ink hover:bg-ink hover:text-white',
};

export function ButtonLink({ tone = 'primary', className = '', ...props }: ComponentProps<typeof Link> & { tone?: keyof typeof buttonTone }) {
  return <Link className={`${buttonBase} ${buttonTone[tone]} ${className}`} {...props} />;
}

export function TextLink({ className = '', ...props }: ComponentProps<typeof Link>) {
  return <Link className={`link-line font-semibold ${className}`} {...props} />;
}

/** Renders CMS text, turning empty lines into paragraphs. */
export function Prose({ text, className = '' }: { text: string; className?: string }) {
  return (
    <div className={`space-y-5 ${className}`}>
      {text.split(/\n\s*\n/).filter(Boolean).map((p) => <p key={p.slice(0, 48)}>{p}</p>)}
    </div>
  );
}

export function Photo({ src, sizes, className = '', position, film, reveal = true, priority = false }: {
  src: string; sizes: string; className?: string; position?: string; film?: FilmName; reveal?: boolean; priority?: boolean;
}) {
  // Pictures set the scene beside text that carries the meaning, so they are hidden from screen readers.
  return (
    <div className={`relative overflow-hidden bg-navy ${reveal ? 'reveal' : ''} ${className}`}>
      <Picture src={src} film={film} position={position} sizes={sizes} preload={priority} fetchPriority={priority ? 'high' : undefined} quality={75} />
    </div>
  );
}

type Item = { title: string; text: string };

/** Two-column list of titled points. */
export function Points({ items, dark = false, columns = 2 }: { items: readonly Item[]; dark?: boolean; columns?: 2 | 3 }) {
  return (
    <ul className={`grid gap-x-12 gap-y-10 sm:grid-cols-2 ${columns === 3 ? 'lg:grid-cols-3' : ''}`}>
      {items.map((i) => (
        <li key={i.title}>
          <h3 className="text-xl leading-snug">{i.title}</h3>
          <p className={`mt-2 ${dark ? 'text-steel' : 'text-slate'}`}>{i.text}</p>
        </li>
      ))}
    </ul>
  );
}

export function SplitSection({ heading, id, children, className = '', aside, large = false }: {
  heading: string; id?: string; children: ReactNode; className?: string; aside?: ReactNode; large?: boolean;
}) {
  return (
    <section id={id} className={`band ${className}`}>
      <div className="wrap grid gap-x-12 gap-y-10 lg:grid-cols-12">
        <div className={large ? 'lg:col-span-6' : 'lg:col-span-4'}>
          <div className="lg:sticky lg:top-32">
            <h2 className={large ? 'text-title' : 'text-section'}>{heading}</h2>
            {aside}
          </div>
        </div>
        <div className={large ? 'lg:col-span-6' : 'lg:col-span-7 lg:col-start-6'}>{children}</div>
      </div>
    </section>
  );
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
