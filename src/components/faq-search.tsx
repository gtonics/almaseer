'use client';

import { useState } from 'react';
import { FaqList } from './faq-list';
import { SearchField } from './search-field';
import type { Dictionary } from '@/i18n';
import { matches } from '@/lib/search';

type Group = { id: string; name: string; faqs: { question: string; answer: string }[] };

export function FaqSearch({ groups, d }: { groups: Group[]; d: Dictionary['search'] }) {
  const [q, setQuery] = useState('');
  const found = groups
    .map((g) => ({ ...g, faqs: g.faqs.filter((f) => matches(q, `${g.name} ${f.question} ${f.answer}`)) }))
    .filter((g) => g.faqs.length);
  const count = found.reduce((n, g) => n + g.faqs.length, 0);
  return (
    <>
      <SearchField label={d.faqLabel} placeholder={d.faqPlaceholder} clear={d.clear} value={q} onChange={setQuery} />
      <p role="status" className="mt-4 text-slate">{count === 0 ? d.none : `${count} question${count === 1 ? '' : 's'}`}</p>
      <div className="mt-14 grid gap-x-14 gap-y-12 lg:grid-cols-12">
        <nav aria-label={d.faqSectors} className="lg:col-span-4">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 lg:sticky lg:top-28 lg:block lg:space-y-1">
            {found.map((g) => <li key={g.id}><a href={`#${g.id}`} className="inline-block py-1.5 text-lg font-semibold text-blue hover:text-ink lg:text-xl">{g.name}</a></li>)}
          </ul>
        </nav>
        <div className="space-y-20 lg:col-span-8">
          {found.map((g) => (
            <section key={g.id} id={g.id}>
              <h2 className="mb-7 text-section">{g.name}</h2>
              <FaqList faqs={g.faqs} />
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
