import { useSyncExternalStore } from 'react';

/**
 * Privacy mode: values hidden on screen. The state lives in memory only (never in localStorage),
 * so every page load starts hidden. It is not encryption: the API still returns the values.
 */
let hidden = import.meta.env.MODE !== 'test';
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const MASK = '••••';
export const isHidden = () => hidden;
export function setHidden(next: boolean) {
  if (next === hidden) return;
  hidden = next;
  listeners.forEach((l) => l());
}
export const useHidden = () => useSyncExternalStore(subscribe, isHidden, isHidden);

/** The one place a money or sats value becomes text: every formatter returns through here. */
export const mask = (text: string) => (hidden ? MASK : text);
