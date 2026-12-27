import type { SiteDocument } from '@/lib/content';
import type { Dictionary } from '@/i18n';

export function DocumentList({ documents, d }: { documents: readonly SiteDocument[]; d: Dictionary['documents'] }) {
  return (
    <ul className="border-t border-mist">
      {documents.map((doc) => (
        <li key={doc.slug} className="border-b border-mist">
          <a href={doc.href} download={doc.category === 'form' ? `${doc.slug}.xlsx` : undefined} type={doc.category === 'form' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'application/pdf'} className="group grid grid-cols-[1fr_auto] items-center gap-x-6 py-5">
            <span>
              <span className="block text-lg font-semibold leading-snug transition-colors group-hover:text-blue">{doc.title}</span>
              <span className="mt-1 block text-slate">{doc.summary} {doc.date && `${d.dated} ${doc.date}.`}</span>
            </span>
            <span className="flex items-center gap-3 font-semibold text-blue">
              {doc.category === 'form' ? 'Excel' : d.pdf}
              <svg aria-hidden="true" viewBox="0 0 16 18" className="w-4 transition-transform duration-300 group-hover:translate-y-0.5"><path d="M8 0v11M3 6.5l5 5 5-5M0 16.5h16" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
