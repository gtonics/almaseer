import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cmsEnabled } from '@/lib/cms-enabled';
import KeystaticApp from './keystatic';

export const metadata: Metadata = { title: 'Content editor', robots: { index: false, follow: false } };

export default function Layout() {
  if (!cmsEnabled) notFound();
  return (
    <html lang="en">
      <body>
        <KeystaticApp />
      </body>
    </html>
  );
}
