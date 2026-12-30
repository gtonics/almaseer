'use client';

import { useEffect, useRef, useState } from 'react';
import type { Dictionary } from '@/i18n';
import { setMotion, useMotion } from './motion';

/**
 * Lets anyone stop or start decorative motion. The choice is remembered. Beside a film, the button shows what that film is really
 * doing, because a browser or a reduced-motion setting can hold it still. A press then starts it.
 */
export function MotionToggle({ d, compact = false, className = '' }: { d: Dictionary['motion']; compact?: boolean; className?: string }) {
  const motion = useMotion();
  const ref = useRef<HTMLButtonElement>(null);
  const [playing, setPlaying] = useState<boolean>();

  const film = () => (compact ? ref.current?.parentElement?.querySelector('video') : null);
  useEffect(() => {
    const video = compact ? ref.current?.parentElement?.querySelector('video') : null;
    if (!video) return;
    const update = () => setPlaying(!video.paused);
    const events = ['playing', 'pause', 'emptied'] as const;
    events.forEach((e) => video.addEventListener(e, update));
    const first = requestAnimationFrame(update);
    return () => { cancelAnimationFrame(first); events.forEach((e) => video.removeEventListener(e, update)); };
  }, [compact]);

  const on = playing ?? motion;
  const label = on ? d.pause : d.play;
  const press = () => {
    setMotion(!on);
    // The press itself allows playback where the browser refused to start the film alone.
    const video = film();
    if (!on && video?.src) video.play().catch(() => { /* The still remains. */ });
  };
  return (
    <button ref={ref} type="button" onClick={press} title={compact ? label : undefined}
      className={`inline-flex items-center gap-2 transition-colors hover:text-white ${compact ? 'size-11 justify-center' : ''} ${compact && !/\btext-/.test(className) ? 'text-white/75' : ''} ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 12 12" className="w-3" fill="currentColor">{on ? <path d="M2 1h3v10H2zM7 1h3v10H7z" /> : <path d="M2 0.5 11 6 2 11.5z" />}</svg>
      <span className={compact ? 'sr-only' : ''}>{label}</span>
    </button>
  );
}
