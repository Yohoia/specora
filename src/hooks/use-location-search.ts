'use client';
import { useSyncExternalStore } from 'react';
function subscribe(callback: () => void) {
  window.addEventListener('popstate', callback);
  window.addEventListener('specora:location', callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener('specora:location', callback);
  };
}
export function useLocationSearch() {
  return useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => '',
  );
}
