'use client';

import Image from 'next/image';
import { useState } from 'react';
import { initials } from '@/lib/initials';

/** A small portrait. The photos were already cut into circles, so the frame is round. The photos are 128 pixels wide, so do not show them larger than this. Initials stand in if one is missing. */
export function StaffPhoto({ name, src }: { name: string; src?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <span aria-hidden="true" className="relative flex size-16 shrink-0 rounded-full items-center justify-center overflow-hidden bg-navy text-lg font-semibold text-steel">
      {initials(name)}
      {src && !failed && <Image src={src} alt="" fill sizes="64px" quality={80} onError={() => setFailed(true)} className="bg-white object-cover" />}
    </span>
  );
}
