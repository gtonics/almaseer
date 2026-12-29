'use client';

import Image from 'next/image';
import { useState } from 'react';
import { initials } from '@/lib/initials';

/** A small portrait. The photos were already cut into circles, so the frame is round. Most photos are 128 pixels wide, so large is as large as they can go. Initials stand in if one is missing. */
export function StaffPhoto({ name, src, large = false }: { name: string; src?: string; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <span aria-hidden="true" className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-navy font-semibold text-steel ${large ? 'size-24 text-3xl sm:size-28' : 'size-16 text-lg'}`}>
      {initials(name)}
      {src && !failed && <Image src={src} alt="" fill sizes={large ? '112px' : '64px'} quality={80} onError={() => setFailed(true)} className="bg-white object-cover object-top" />}
    </span>
  );
}
