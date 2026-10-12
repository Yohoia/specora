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
export function updateGalleryLocation(q: string, category: string) {
  const p = new URLSearchParams();
  if (q) p.set('q', q);
  if (category !== '全部') p.set('category', category);
  history.replaceState(null, '', p.size ? '/?' + p : '/');
  window.dispatchEvent(new Event('specora:location'));
}
