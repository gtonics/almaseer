import 'server-only';

const WINDOW = 10 * 60 * 1000;
const MAX = 5;
const hits = new Map<string, number[]>();

/**
 * Allows five inquiries per address in ten minutes. Memory is per server instance, so this slows
 * abuse rather than stopping it completely. Turnstile is the main defence on a public site.
 */
export function allowRequest(key: string, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= MAX) return false;
  hits.set(key, [...recent, now]);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > WINDOW) hits.delete(k);
  return true;
}
