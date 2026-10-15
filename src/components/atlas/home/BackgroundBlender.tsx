'use client';

import { forwardRef, useRef, useMemo, useImperativeHandle } from 'react';
import gsap from 'gsap';
import { absoluteModulo } from '@/lib/atlas/utils';
import type { BackgroundHandle, ItemsProps } from './types';

// Extracted from HomePage.tsx; preserve the existing animation selectors and timing.

/* ===== P: 背景色混合（源 L521-555） ===== */
export const BackgroundBlender = forwardRef<BackgroundHandle, ItemsProps>(
  function BackgroundBlender(e, t) {
    const { items: n } = e;
    const s = useRef<HTMLDivElement>(null);
    function r() {
      return gsap.utils.toArray<HTMLMetaElement>('meta[name="theme-color"]')[0];
    }
    useImperativeHandle(
      t,
      () => ({
        blend: (e: number, t: number) => {
          gsap.fromTo(
            s.current,
            { backgroundColor: n[absoluteModulo(e, n.length)].bg },
            {
              backgroundColor: n[absoluteModulo(t, n.length)].bg,
              duration: 0.4,
              ease: 'none',
              onUpdate() {
                const e = r();
                e?.setAttribute('content', String(gsap.getProperty(s.current, 'backgroundColor')));
              },
            },
          );
        },
        set: (e: number) => {
          gsap.set(s.current, { backgroundColor: n[absoluteModulo(e, n.length)].bg });
          const t = r();
          t?.setAttribute('content', n[absoluteModulo(e, n.length)].bg);
        },
      }),
      [n, s],
    );
    return useMemo(
      () => <div ref={s} className="absolute inset-0" style={{ backgroundColor: n[0].bg }} />,
      [n],
    );
  },
);
