'use client';

import { useEffect, useRef } from 'react';
import { addLive, whenIdle } from './engine';

/** Slow contour lines for plain dark sections, like isobars on a weather chart. */
export function LiveField({ tone = 'midnight' }: { tone?: 'midnight' | 'blue' }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let remove = () => {};
    const cancel = whenIdle(() => {
      remove = addLive(canvas, (c, w, h, time, scale) => {
        const t = time + 40;
        const gap = 30 * scale, step = 26 * scale;
        const rows = Math.ceil(h / gap) + 8;
        c.lineWidth = scale;
        for (let r = -4; r < rows; r++) {
          c.beginPath();
          for (let x = 0; x <= w + step; x += step) {
            const u = x / scale / 1000;
            const y = r * gap
              + scale * 46 * Math.sin(u * 2.6 + t * 0.11 + r * 0.09)
              + scale * 26 * Math.sin(u * 5.3 - t * 0.16 + r * 0.21)
              + scale * 11 * Math.sin(u * 9.7 + t * 0.21 - r * 0.13);
            if (x === 0) c.moveTo(x, y); else c.lineTo(x, y);
          }
          const pulse = 0.5 + 0.5 * Math.sin(r * 0.55 - t * 0.35);
          c.strokeStyle = tone === 'blue' ? `rgba(255,255,255,${0.05 + 0.13 * pulse})` : `rgba(122,160,208,${0.06 + 0.16 * pulse})`;
          c.stroke();
        }
        return true;
      });
    });
    return () => { cancel(); remove(); };
  }, [tone]);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full opacity-0 transition-opacity duration-1000" />;
}
