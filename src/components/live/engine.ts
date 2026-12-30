import { motionOn, onMotionChange } from './motion';

/**
 * One clock for every moving background. It draws at 30 frames a second, only what is on screen, and
 * stops when the tab is hidden, when the visitor pauses motion, or when the device cannot keep up.
 */
export type Painter = (c: CanvasRenderingContext2D, w: number, h: number, t: number, scale: number) => boolean;
type Item = { canvas: HTMLCanvasElement; paint: Painter; visible: boolean; active: () => boolean; since: number; shown: boolean };

const items = new Set<Item>();
const FRAME = 1000 / 30;
let frame = 0;
let last = 0;
let slow = 0;
let quality = 1;
let observer: IntersectionObserver | undefined;

function tick(now: number) {
  frame = requestAnimationFrame(tick);
  const gap = now - last;
  if (gap < FRAME - 4) return;
  if (last && gap < 1000) {
    // Sustained slow frames: draw at a lower resolution, then stop and keep the plain background.
    slow = gap > 55 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 40) {
      slow = 0;
      quality -= 0.35;
      if (quality < 0.4) { stop(); items.forEach((i) => { i.canvas.style.opacity = '0'; }); return; }
    }
  }
  last = now;
  for (const item of items) {
    if (!item.visible || !item.active()) continue;
    const { canvas } = item;
    const scale = Math.min(window.devicePixelRatio || 1, 1.5) * quality;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) continue;
    const pw = Math.round(w * scale), ph = Math.round(h * scale);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    const c = canvas.getContext('2d');
    if (!c) continue;
    if (!item.since) item.since = now;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, pw, ph);
    if (!item.paint(c, pw, ph, (now - item.since) / 1000, scale)) item.since = 0;
    else if (!item.shown) { item.shown = true; canvas.style.opacity = '1'; }
  }
}

function start() {
  if (frame || document.hidden || quality < 0.4 || !motionOn() || ![...items].some((i) => i.visible)) return;
  last = 0;
  frame = requestAnimationFrame(tick);
}
function stop() { cancelAnimationFrame(frame); frame = 0; }
const refresh = () => { stop(); start(); };

export function addLive(canvas: HTMLCanvasElement, paint: Painter, active: () => boolean = () => true) {
  const item: Item = { canvas, paint, visible: false, active, since: 0, shown: false };
  if (!observer) {
    observer = new IntersectionObserver((entries) => {
      for (const e of entries) for (const i of items) if (i.canvas === e.target) i.visible = e.isIntersecting;
      refresh();
    }, { rootMargin: '80px' });
    document.addEventListener('visibilitychange', refresh);
    onMotionChange(refresh);
  }
  items.add(item);
  observer.observe(canvas);
  return () => { observer?.unobserve(canvas); items.delete(item); if (!items.size) stop(); };
}

let able: boolean | undefined;
/** False on devices that would draw in software, without a graphics chip. They keep the plain background. */
function capable() {
  if (able === undefined) {
    const gl = document.createElement('canvas').getContext('webgl', { failIfMajorPerformanceCaveat: true });
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    const renderer = gl ? String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : '';
    // Some browsers accept the option above and still render in software, so check the name as well.
    able = Boolean(gl) && !/swiftshader|llvmpipe|software|basic render/i.test(renderer);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return able;
}

/** Tells a film when to run: on screen, tab in view, motion allowed. */
export function watchLive(element: HTMLElement, change: (run: boolean) => void) {
  let visible = false;
  const update = () => change(visible && !document.hidden && motionOn());
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }, { threshold: 0.2 });
  seen.observe(element);
  document.addEventListener('visibilitychange', update);
  const off = onMotionChange(update);
  return () => { seen.disconnect(); document.removeEventListener('visibilitychange', update); off(); };
}

let quiet = false;
/** Waits until the page has loaded and gone quiet, so motion never competes with content. Films need no graphics chip. */
export function whenIdle(run: () => void, drawn = true) {
  let cancelled = false;
  // Once the page is quiet, whatever appears later starts at once.
  if (quiet && (!drawn || capable())) { run(); return () => {}; }
  const go = () => {
    const later = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 300));
    window.setTimeout(() => later(() => { quiet = true; if (!cancelled && (!drawn || capable())) run(); }, { timeout: 2500 }), 500);
  };
  if (document.readyState === 'complete') go();
  else window.addEventListener('load', go, { once: true });
  return () => { cancelled = true; window.removeEventListener('load', go); };
}
