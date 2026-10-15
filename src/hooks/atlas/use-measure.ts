'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import type { RefObject } from 'react';
import type { MeasuredSize } from './types';
import { useIsomorphicLayoutEffect } from './use-isomorphic-layout-effect';

// Browser hooks adapted from the reference runtime.

interface MeasureOptions {
  ref: RefObject<HTMLElement | null>;
  box?: ResizeObserverBoxOptions;
  onResize?: (size: MeasuredSize) => void;
}

export function useMeasure({ ref, box = 'content-box', onResize }: MeasureOptions) {
  const [{ width, height }, setState] = useState<MeasuredSize>({
    width: undefined,
    height: undefined,
  });
  const mounted = useRef(false);
  useEffect(
    () => (
      (mounted.current = true),
      () => {
        mounted.current = false;
      }
    ),
    [],
  );
  const canSet = useCallback(() => mounted.current, []);
  const c = useRef<MeasuredSize>({ width: undefined, height: undefined });
  const f = useRef(onResize);
  useIsomorphicLayoutEffect(() => {
    f.current = onResize;
  }, [onResize]);
  useEffect(() => {
    if (!ref.current || typeof window === 'undefined' || !('ResizeObserver' in window)) return;
    const ro = new ResizeObserver(([entry]) => {
      const key =
        box === 'border-box'
          ? 'borderBoxSize'
          : box === 'device-pixel-content-box'
            ? 'devicePixelContentBoxSize'
            : 'contentBoxSize';
      const w = getSize(entry, key, 'inlineSize');
      const h = getSize(entry, key, 'blockSize');
      if (c.current.width !== w || c.current.height !== h) {
        const t = { width: w, height: h };
        c.current.width = w;
        c.current.height = h;
        if (f.current) f.current(t);
        else if (canSet()) setState(t);
      }
    });
    return (ro.observe(ref.current, { box }), () => ro.disconnect());
  }, [box, ref, canSet]);
  return { width, height };
}

type BoxSizeKey = 'borderBoxSize' | 'devicePixelContentBoxSize' | 'contentBoxSize';

function getSize(t: ResizeObserverEntry, e: BoxSizeKey, n: 'inlineSize' | 'blockSize') {
  return t[e]
    ? Array.isArray(t[e])
      ? t[e][0][n]
      : (t[e] as unknown as ResizeObserverSize)[n]
    : 'contentBoxSize' === e
      ? t.contentRect['inlineSize' === n ? 'width' : 'height']
      : void 0;
}
