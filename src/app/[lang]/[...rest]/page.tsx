import { notFound } from 'next/navigation';

/** Sends unknown addresses to the branded "not found" page. */
export default function Unknown() {
  notFound();
}
