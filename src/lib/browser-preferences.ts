'use client';

import { useSyncExternalStore } from 'react';

type BrowserPreference = 'essential' | 'remember';
const preferenceKey = 'harlen-west-browser-preferences-v1';
const preferenceEvent = 'harlen-west:browser-preference';
let inMemoryPreference: BrowserPreference | null = null;

export function getBrowserPreference() {
  if (inMemoryPreference) return inMemoryPreference;
  try {
    const saved = localStorage.getItem(preferenceKey);
    return saved === 'essential' || saved === 'remember' ? saved : null;
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === preferenceKey || event.key === null) onChange();
  }
  window.addEventListener('storage', onStorage);
  window.addEventListener(preferenceEvent, onChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(preferenceEvent, onChange);
  };
}

export function useBrowserPreference() {
  return useSyncExternalStore(subscribe, getBrowserPreference, () => undefined);
}

export function saveBrowserPreference(preference: BrowserPreference) {
  try {
    localStorage.setItem(preferenceKey, preference);
    inMemoryPreference = null;
  } catch {
    inMemoryPreference = preference;
  }
  window.dispatchEvent(new Event(preferenceEvent));
}
