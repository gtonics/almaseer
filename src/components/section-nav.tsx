'use client';

import { useEffect, useRef, useState } from 'react';

/** Contents bar for long pages. It stays under the menu and marks the section being read. */
export function SectionNav({ label, items }: { label: string; items: { id: string; label: string }[] }) {
  const [current, setCurrent] = useState('');
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => {
        const entered = entries.find((e) => e.isIntersecting);
        if (entered) setCurrent(entered.target.id);
        // Above the first section nothing is marked.
        else setCurrent((now) => (entries.some((e) => e.target.id === now) ? '' : now));
      },
      { rootMargin: '-30% 0px -65% 0px' },
    );
    items.forEach((i) => { const el = document.getElementById(i.id); if (el) seen.observe(el); });
    return () => seen.disconnect();
  }, [items]);
  // On a phone the bar scrolls sideways, so keep the current entry in view without moving the page.
  useEffect(() => {
    const ul = list.current;
    const a = ul?.querySelector<HTMLElement>('[aria-current]');
    // With nothing marked, the reader is back above the first section, or past the last one.
    if (ul && a) ul.scrollTo({ left: a.offsetLeft - ul.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' });
    else if (ul && ul.getBoundingClientRect().top > 80) ul.scrollTo({ left: 0, behavior: 'smooth' });
  }, [current]);
  return (
    <nav aria-label={label} className="sticky top-18 z-30 bg-white shadow-[0_1px_0_var(--color-mist)]">
      <ul ref={list} className="wrap relative flex gap-x-7 overflow-x-auto [scrollbar-width:none] nav:gap-x-9">
        {items.map((i) => (
          <li key={i.id} className="shrink-0">
            <a href={`#${i.id}`} aria-current={current === i.id ? 'location' : undefined}
              className="flex min-h-14 items-center text-slate shadow-[inset_0_0_0_transparent] transition-[color,box-shadow] duration-300 hover:text-blue aria-[current=location]:font-semibold aria-[current=location]:text-ink aria-[current=location]:shadow-[inset_0_-3px_0_var(--color-blue)] focus-visible:-outline-offset-3">{i.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
