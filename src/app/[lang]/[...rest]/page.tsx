import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const metadata: Metadata = { title: 'Page not found | Almaseer Insurance', robots: { index: false } };

/** Sends unknown addresses to the branded "not found" page. */
export default function Unknown() {
  notFound();
}
