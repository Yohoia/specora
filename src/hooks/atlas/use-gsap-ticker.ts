'use client';

import { useEffect } from 'react';
import gsap from 'gsap';

// Browser hooks adapted from the reference runtime.

/** module 88 (L): gsap ticker rAF 订阅 */
export function useGsapTicker(t: Parameters<typeof gsap.ticker.add>[0]) {
  useEffect(
    () => (
      gsap.ticker.add(t),
      () => {
        gsap.ticker.remove(t);
      }
    ),
    [t],
  );
}
