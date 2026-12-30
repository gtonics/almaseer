type Item = { title: string; text: string };

/** Strategy on top, the three lines side by side, and the systems and controls that carry them. The order comes from the page in the CMS. */
export function DefenceMatrix({ items }: { items: readonly Item[] }) {
  const lines = items.filter((i) => i.text);
  const first = items.findIndex((i) => i.text);
  const bar = (i: Item, className: string) => <p key={i.title} className={`p-5 text-center text-xl font-semibold lg:p-6 lg:text-2xl ${className}`}>{i.title}</p>;
  const under = items.slice(first).filter((i) => !i.text);
  return (
    <div className="space-y-1.5">
      {items.slice(0, first).map((i) => bar(i, 'bg-lime text-midnight'))}
      <ol className="grid gap-1.5 lg:grid-cols-3">
        {lines.map((i, n) => (
          <li key={i.title} className={`p-6 lg:min-h-64 lg:p-8 ${['bg-blue', 'bg-blue-deep', 'bg-navy'][n % 3]}`}>
            <h3 className="text-2xl lg:text-3xl">{i.title}</h3>
            <ul className="mt-5 space-y-2.5 text-lead text-white/90">{i.text.split('\n').filter(Boolean).map((x) => <li key={x}>{x}</li>)}</ul>
          </li>
        ))}
      </ol>
      {under.map((i, n) => (
        <div key={i.title} className="space-y-1.5">
          {n > 0 && <svg aria-hidden="true" viewBox="0 0 28 26" className="mx-auto my-3 w-8 text-lime"><path d="M8 25V2M2 8l6-6 6 6M20 1v23M14 18l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>}
          {bar(i, 'border border-steel/50')}
        </div>
      ))}
    </div>
  );
}
