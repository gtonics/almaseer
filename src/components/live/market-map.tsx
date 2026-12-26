'use client';

import { useEffect, useRef } from 'react';
import { addLive, whenIdle } from './engine';
import { land, landOrigin } from './land';

/** `drop` moves a name down, clear of the routes. */
type City = { lon: number; lat: number; side: 'left' | 'right'; drop?: number };

/** The names come from src/i18n, in this order: Baghdad, London, Dubai, Singapore. */
const home: City = { lon: 44.4, lat: 33.3, side: 'left' };
const markets: City[] = [
  { lon: -0.1, lat: 51.5, side: 'left' },
  { lon: 55.3, lat: 25.2, side: 'right', drop: 8 },
  { lon: 103.8, lat: 1.4, side: 'left' },
];
/** Position as a share of the canvas, which shows 160 degrees across and 97 down. */
const place = (lon: number, lat: number) => [0.52 + (lon - 50) / 160, 0.5 - (lat - 27) / 97];
/** How clearly land shows: full around the routes, then fading to nothing before any edge of the canvas. */
const clarity = (lon: number, lat: number) => {
  const a = 1 - Math.min(1, Math.max(0, (Math.hypot((lon - 50) / 78, (lat - 28) / 47) - 0.42) / 0.58));
  return a * a * (3 - 2 * a);
};

/** Baghdad and the reinsurance centres Almaseer Insurance works with. Risk travels out along each route and capacity returns. */
export function MarketMap({ label, strong, cities, className = 'max-w-xl' }: { label: string; strong: boolean; cities: readonly string[]; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const names = useRef(cities);
  const emphasis = useRef(strong);
  useEffect(() => { emphasis.current = strong; }, [strong]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let level = 0;
    const family = getComputedStyle(canvas).fontFamily;
    // The land never moves, so its dots are drawn once and reused.
    const base = document.createElement('canvas');
    const paint = (c: CanvasRenderingContext2D, w: number, h: number, t: number, scale: number) => {
      level += ((emphasis.current ? 1 : 0) - level) * 0.12;
      const at = (lon: number, lat: number) => { const [x, y] = place(lon, lat); return [x * w, y * h]; };
      if (base.width !== w || base.height !== h) {
        base.width = w;
        base.height = h;
        const dots = base.getContext('2d')!;
        const radius = 1.35 * scale * Math.min(1.1, Math.max(0.6, w / scale / 760));
        land.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') {
          const lon = landOrigin.lon + (i + (j % 2) / 2) * landOrigin.step, lat = landOrigin.lat - j * landOrigin.step;
          const [x, y] = at(lon, lat);
          dots.fillStyle = `rgba(169,187,207,${0.62 * clarity(lon, lat)})`;
          dots.beginPath(); dots.arc(x, y, radius, 0, 7); dots.fill();
        } });
      }
      c.drawImage(base, 0, 0);
      const [bx, by] = at(home.lon, home.lat);
      c.font = `600 ${(w / scale > 480 ? 16 : 13) * scale}px ${family}`;
      c.textBaseline = 'middle';
      markets.forEach((m, k) => {
        const [mx, my] = at(m.lon, m.lat);
        const lift = Math.hypot(mx - bx, my - by) * 0.32 + 8 * scale;
        const cx = (bx + mx) / 2, cy = Math.min(by, my) - lift + Math.abs(by - my) * 0.35;
        const on = (s: number) => [(1 - s) ** 2 * bx + 2 * (1 - s) * s * cx + s * s * mx, (1 - s) ** 2 * by + 2 * (1 - s) * s * cy + s * s * my];
        c.strokeStyle = `rgba(151,195,86,${0.45 + 0.5 * level})`;
        c.lineWidth = (1.2 + 0.8 * level) * scale;
        c.beginPath();
        c.moveTo(bx, by);
        c.quadraticCurveTo(cx, cy, mx, my);
        c.stroke();
        for (const back of [false, true]) {
          const s = (t / 4.5 + k * 0.31 + (back ? 0.5 : 0)) % 1;
          for (let i = 0; i < 7; i++) {
            const p = s - i * 0.014;
            if (p < 0) continue;
            const [x, y] = on(back ? 1 - p : p);
            c.fillStyle = back ? `rgba(255,255,255,${0.9 - i * 0.12})` : `rgba(190,232,120,${1 - i * 0.13})`;
            c.beginPath(); c.arc(x, y, (2.7 - i * 0.28) * scale, 0, 7); c.fill();
          }
        }
      });
      [home, ...markets].forEach((m, k) => {
        const [x, y] = at(m.lon, m.lat);
        const ring = (t / 2.8 + k * 0.23) % 1;
        c.strokeStyle = `rgba(151,195,86,${(1 - ring) * 0.8})`;
        c.lineWidth = 1.2 * scale;
        c.beginPath(); c.arc(x, y, (4 + ring * (k ? 9 : 15)) * scale, 0, 7); c.stroke();
        c.fillStyle = k ? '#fff' : '#97c356';
        c.beginPath(); c.arc(x, y, (k ? 3.4 : 4.8) * scale, 0, 7); c.fill();
        c.fillStyle = '#fff';
        c.textAlign = m.side === 'left' ? 'right' : 'left';
        c.shadowColor = '#071a33'; c.shadowBlur = 5 * scale;
        c.fillText(names.current[k], x + (m.side === 'left' ? -11 : 11) * scale, y + (m.drop ?? 0) * scale);
        c.shadowBlur = 0;
      });
      return true;
    };
    // The map carries information, so it is drawn once even where motion is off.
    const still = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * scale;
      canvas.height = canvas.clientHeight * scale;
      const c = canvas.getContext('2d');
      if (c) paint(c, canvas.width, canvas.height, 1.6, scale);
    };
    document.fonts.ready.then(still);
    let remove = () => {};
    const cancel = whenIdle(() => { remove = addLive(canvas, paint); });
    return () => { cancel(); remove(); };
  }, []);

  return <canvas ref={ref} role="img" aria-label={label} className={`block aspect-[8/5] w-full font-sans ${className}`} />;
}
