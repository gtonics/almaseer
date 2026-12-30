/** The major risk categories around the company. They are a set, with no order between them. On a phone they are a plain list. */
export function RiskWheel({ label, items }: { label: string; items: readonly string[] }) {
  const at = (n: number, radius: number) => {
    const angle = (n / items.length) * 2 * Math.PI - Math.PI / 2;
    return { x: 50 + radius * Math.cos(angle), y: 50 + radius * Math.sin(angle) };
  };
  return (
    <div className="relative sm:mx-auto sm:aspect-square sm:max-w-[40rem]">
      <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 hidden size-full text-steel sm:block">
        {items.map((name, n) => { const p = at(n, 38); return <line key={name} x1="50" y1="50" x2={p.x.toFixed(2)} y2={p.y.toFixed(2)} stroke="currentColor" strokeWidth="0.3" />; })}
      </svg>
      <p aria-hidden="true" className="absolute left-1/2 top-1/2 hidden size-[36%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-navy text-center text-xl font-semibold leading-tight text-white sm:flex lg:text-2xl">Almaseer<br />Insurance</p>
      <ul aria-label={label} className="space-y-3 sm:space-y-0">
        {items.map((name, n) => {
          const p = at(n, 38);
          return (
            <li key={name} style={{ '--x': `${p.x.toFixed(2)}%`, '--y': `${p.y.toFixed(2)}%` } as React.CSSProperties}
              className="text-2xl font-semibold sm:absolute sm:left-[var(--x)] sm:top-[var(--y)] sm:flex sm:size-[23%] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:items-center sm:justify-center sm:rounded-full sm:bg-blue sm:text-center sm:text-[clamp(0.9375rem,0.7rem+0.55vw,1.125rem)] sm:text-white">{name}</li>
          );
        })}
      </ul>
    </div>
  );
}
