'use client';

import { ViewTransition, type ReactNode } from 'react';
import { usePath } from '@/lib/use-path';

/** Cross-fades between pages. Keyed by path, so searches and form results on a page do not trigger it. */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePath();
  return <ViewTransition key={pathname} enter="auto" exit="auto" default="none">{children}</ViewTransition>;
}
