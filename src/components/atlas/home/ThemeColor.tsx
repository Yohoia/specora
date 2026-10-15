'use client';

import { useEffect } from 'react';
import gsap from 'gsap';

// Extracted from HomePage.tsx; preserve the existing animation selectors and timing.

/* ===== _: theme-color（源 L953-962） ===== */
export function ThemeColor({ content: t }: { content: string }) {
  useEffect(() => {
    const e = gsap.utils.toArray<HTMLMetaElement>('meta[name="theme-color"]')[0];
    if (e) e?.setAttribute('content', t);
    else {
      const e = document.createElement('meta');
      e?.setAttribute('name', 'theme-color');
      e?.setAttribute('content', t);
      document.head.appendChild(e);
    }
    // Later changes are owned by the background tween, not this initial value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
