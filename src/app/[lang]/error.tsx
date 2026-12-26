'use client';

import { useEffect } from 'react';
import { en } from '@/i18n/en';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="on-dark flex min-h-[80svh] flex-col justify-end bg-midnight text-white">
      <div className="wrap pb-24 pt-44">
        <h1 className="text-title">{en.error.title}</h1>
        <p className="mt-6 max-w-[56ch] text-lead text-steel">{en.error.text}</p>
        <button type="button" onClick={reset} className="mt-9 min-h-12 bg-lime px-6 font-semibold text-midnight">{en.error.retry}</button>
      </div>
    </div>
  );
}
