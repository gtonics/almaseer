import { Prose } from './ui';

type Faq = { question: string; answer: string };

export function FaqList({ faqs }: { faqs: readonly Faq[] }) {
  return (
    <div className="border-t border-mist">
      {faqs.map((f) => (
        <details key={f.question} className="group border-b border-mist">
          <summary className="flex min-h-16 items-center justify-between gap-6 py-4 text-lg font-semibold leading-snug transition-colors hover:text-blue">
            {f.question}
            <span aria-hidden="true" className="relative size-4 shrink-0 before:absolute before:inset-x-0 before:top-[7px] before:h-0.5 before:bg-blue after:absolute after:inset-x-0 after:top-[7px] after:h-0.5 after:rotate-90 after:bg-blue after:transition-transform after:duration-300 group-open:after:rotate-0" />
          </summary>
          <Prose text={f.answer} className="max-w-[68ch] pb-7 text-slate" />
        </details>
      ))}
    </div>
  );
}
