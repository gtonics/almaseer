import Link from 'next/link';
import { t } from '@/i18n';
import { localePath, type Locale } from '@/i18n/config';
import { getKeyFacts, type SiteDocument } from '@/lib/content';
import { DocumentList } from './document-list';

type Props = {
  locale: Locale;
  /** The insurance page this sits on. Its own key facts are shown in blue. */
  sector?: readonly string[];
  /** Which key facts to list, in order. Leave out for all of them. */
  only?: readonly (string | null)[];
  /** The key facts page being read, left out of the list. */
  current?: string;
  /** Key facts that are PDF downloads. */
  documents?: readonly SiteDocument[];
};

export async function KeyFactsIndex({ locale, sector, only, current, documents = [] }: Props) {
  const all = await getKeyFacts(locale);
  const dict = t(locale);
  const d = dict.keyFacts;
  const list = (only ? only.flatMap((slug) => all.filter((f) => f.slug === slug)) : all).filter((f) => f.slug !== current);
  const few = list.length < 3;
  const pdfTiles = few ? documents : [];
  const five = !few && list.length % 5 === 0;
  return (
    <section id="key-facts" className="band bg-offwhite">
      <div className="wrap">
        <div className="mb-10 grid items-end gap-x-14 gap-y-5 lg:mb-14 lg:grid-cols-12">
          <h2 className="text-title lg:col-span-6">{d.heading}</h2>
          <p className="max-w-[46ch] text-lead text-slate lg:col-span-6">{d.text}</p>
        </div>
        <ul className={`grid gap-1.5 ${few ? (list.length + pdfTiles.length > 1 ? 'md:grid-cols-2' : '') : `grid-cols-2 ${five ? 'lg:grid-cols-5' : list.length % 3 === 0 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}`}>
          {list.map((f, i) => {
            const lead = !few && i === 0 && list.length % 2 === 1;
            const strong = sector && !current ? sector.includes(f.sector ?? '') : !current && i === 0;
            return (
              <li key={f.slug} className={lead ? `col-span-2 ${five ? 'lg:col-span-1' : ''}` : ''}>
                <Link href={localePath(locale, `/key-facts/${f.slug}`)} className={`group flex h-full min-h-36 flex-col justify-between gap-6 p-5 transition-colors duration-300 lg:min-h-44 lg:p-7 ${strong ? 'on-dark bg-blue text-white hover:bg-blue-deep' : 'bg-white hover:bg-midnight hover:text-white'}`}>
                  <svg aria-hidden="true" viewBox="0 0 30 38" className={`w-7 lg:w-8 ${strong ? 'text-lime' : 'text-leaf group-hover:text-lime'}`} fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 1h18l10 10v26H1zM19 1v10h10M7 11h6M7 17h16M7 23h16M7 29h16" /></svg>
                  <span>
                    <span className={`block font-semibold leading-tight [font-stretch:106%] wrap-anywhere ${few ? 'text-2xl lg:text-3xl' : 'text-lg lg:text-[1.375rem]'}`}>{f.name}</span>
                    {few && <span className="mt-3 block max-w-[62ch]">{f.intro}</span>}
                  </span>
                </Link>
              </li>
            );
          })}
          {pdfTiles.map((doc) => (
            <li key={doc.slug}>
              <a href={doc.href} type="application/pdf" className="group flex h-full min-h-36 flex-col justify-between gap-6 bg-white p-5 transition-colors duration-300 hover:bg-midnight hover:text-white lg:min-h-44 lg:p-7">
                <svg aria-hidden="true" viewBox="0 0 30 38" className="w-7 text-leaf group-hover:text-lime lg:w-8" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 1h18l10 10v26H1zM19 1v10h10M15 15v14M9 23.5l6 6 6-6" /></svg>
                <span>
                  <span className="block text-2xl font-semibold leading-tight [font-stretch:106%] wrap-anywhere lg:text-3xl">{doc.title.replace(/^[^:]+: /, '')}</span>
                  <span className="mt-3 block max-w-[62ch]">{doc.summary} {doc.date && `${dict.documents.dated} ${doc.date}.`}</span>
                  <span className="mt-4 block font-semibold underline underline-offset-4">{d.download}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        {!few && documents.length > 0 && <div className="mt-10"><DocumentList documents={documents} d={dict.documents} /></div>}
      </div>
    </section>
  );
}
