'use client';

import { useEffect, useRef } from 'react';
import { watchLive } from './engine';

/** Moves a photograph very slowly, like a camera on a drone. It runs only on screen and obeys the pause button. */
export function useDrift(on: boolean) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const image = ref.current;
    if (!on || !image) return;
    let move: Animation | undefined;
    const stop = watchLive(image, (run) => {
      if (run && !move) {
        move = image.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.09) translate(-1.6%, 1%)' }],
          { duration: 26000, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
      } else if (run) move?.play();
      else move?.pause();
    });
    return () => { stop(); move?.cancel(); };
  }, [on]);
  return ref;
}
