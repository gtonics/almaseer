'use client';

import { useEffect, useRef } from 'react';
import { watchLive, whenIdle } from './engine';
import { films, filmSources, type MovingName } from './films';

const FADE = 700;

/**
 * Plays a silent film over its still. The still shows first and stays wherever motion is off, the connection is
 * slow or the film cannot load, so nothing depends on the film.
 */
export function LiveFilm({ film, position, play = true }: { film: MovingName; position?: string; play?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const wanted = useRef(play);
  const update = useRef(() => {});
  useEffect(() => { wanted.current = play; update.current(); }, [play]);

  useEffect(() => {
    const video = ref.current;
    const link = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (!video || link?.saveData || /2g|3g/.test(link?.effectiveType ?? '')) return;
    let run = false;
    let stopWatching = () => {};
    let timer: ReturnType<typeof setTimeout> | undefined;
    let queue: string[] = [];

    const show = () => { video.style.opacity = '1'; };
    const chosen = films[film];
    const rate = 'rate' in chosen ? chosen.rate : 1;
    const start = () => { video.playbackRate = rate; video.play().catch(() => { /* Autoplay may be refused, for example in battery saver. The still remains. */ }); };
    const apply = () => {
      if (!run || !wanted.current) { video.pause(); return; }
      if (!video.src) {
        // In a tall frame the film is cropped at the sides, so its height decides the size.
        queue = filmSources(film, Math.max(video.clientWidth, (video.clientHeight * 16) / 9) * window.devicePixelRatio, window.innerWidth < 768);
        video.src = queue.shift()!;
      }
      start();
    };
    update.current = apply;

    // If one size is missing, step down to the next.
    const failed = () => { const next = queue.shift(); if (next) { video.src = next; apply(); } };
    // Fade back to the still just before the end, so the loop never jumps.
    const loop = () => {
      if (timer || video.currentTime < Math.min(films[film].to, video.duration || Infinity) - FADE / 1000 - 0.15) return;
      video.style.opacity = '0';
      timer = setTimeout(() => { video.currentTime = 0; timer = undefined; if (run && wanted.current) start(); }, FADE);
    };
    video.addEventListener('playing', show);
    video.addEventListener('seeked', show);
    video.addEventListener('timeupdate', loop);
    video.addEventListener('error', failed);

    const cancel = whenIdle(() => { stopWatching = watchLive(video, (r) => { run = r; apply(); }); }, false);
    return () => {
      cancel();
      stopWatching();
      clearTimeout(timer);
      update.current = () => {};
      video.removeEventListener('playing', show);
      video.removeEventListener('seeked', show);
      video.removeEventListener('timeupdate', loop);
      video.removeEventListener('error', failed);
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, [film]);

  return (
    <video ref={ref} muted playsInline preload="none" aria-hidden="true" tabIndex={-1} disablePictureInPicture
      className="pointer-events-none absolute inset-0 size-full object-cover opacity-0 transition-opacity ease-linear"
      style={{ objectPosition: position || '50% 50%', transitionDuration: `${FADE}ms` }} />
  );
}
