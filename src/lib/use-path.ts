'use client';

import { usePathname } from 'next/navigation';
import { defaultLocale } from '@/i18n/config';

/** The public path. While pages are pre-rendered the router reports "/en/about" for "/about". */
export function usePath(): string {
  const path = usePathname();
  const prefix = `/${defaultLocale}`;
  if (path === prefix) return '/';
  return path.startsWith(`${prefix}/`) ? path.slice(prefix.length) : path;
}
