'use client';

import type { Dictionary } from '@/i18n';
import { setMotion, useMotion } from './motion';

/** Lets anyone stop decorative motion. The choice is remembered. */
export function MotionToggle({ d, compact = false, className = '' }: { d: Dictionary['motion']; compact?: boolean; className?: string }) {
  const on = useMotion();
  const label = on ? d.pause : d.play;
  return (
    <button type="button" onClick={() => setMotion(!on)} title={compact ? label : undefined}
      className={`inline-flex items-center gap-2 transition-colors hover:text-white ${compact ? 'size-11 justify-center text-white/75' : ''} ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 12 12" className="w-3" fill="currentColor">{on ? <path d="M2 1h3v10H2zM7 1h3v10H7z" /> : <path d="M2 0.5 11 6 2 11.5z" />}</svg>
      <span className={compact ? 'sr-only' : ''}>{label}</span>
    </button>
  );
}
