'use client';

import { useSyncExternalStore } from 'react';

/** Whether decorative motion may run. A visitor's choice comes first, then the system's reduced-motion setting. */
const KEY = 'motion';
const listeners = new Set<() => void>();
let choice: 'on' | 'off' | null | undefined;

const stored = () => {
  if (choice === undefined) {
    try { choice = localStorage.getItem(KEY) as 'on' | 'off' | null; } catch { choice = null; }
  }
  return choice;
};
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)');

export function motionOn(): boolean {
  const c = stored();
  return c ? c === 'on' : !reduced().matches;
}

export function setMotion(on: boolean) {
  choice = on ? 'on' : 'off';
  try { localStorage.setItem(KEY, choice); } catch { /* Storage may be blocked. The choice lasts for this visit. */ }
  document.documentElement.dataset.motion = choice;
  listeners.forEach((l) => l());
}

export function onMotionChange(listener: () => void) {
  const query = reduced();
  listeners.add(listener);
  query.addEventListener('change', listener);
  return () => { listeners.delete(listener); query.removeEventListener('change', listener); };
}

export const useMotion = () => useSyncExternalStore(onMotionChange, motionOn, () => false);
