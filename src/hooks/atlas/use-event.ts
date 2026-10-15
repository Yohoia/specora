'use client';

import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { useIsomorphicLayoutEffect } from './use-isomorphic-layout-effect';

// Browser hooks adapted from the reference runtime.

/** module 9460 (OR): 事件订阅 hook（ref 目标可选，默认 window） */
export function useEvent<K extends keyof WindowEventMap>(
  t: K,
  e: (event: WindowEventMap[K]) => void,
  n?: RefObject<HTMLElement | null>,
  i?: AddEventListenerOptions | boolean,
) {
  const s = useRef(e);
  useIsomorphicLayoutEffect(() => {
    s.current = e;
  }, [e]);
  useEffect(() => {
    const el = n?.current ?? window;
    if (!(el && el.addEventListener)) return;
    const r: EventListener = (event) => s.current(event as WindowEventMap[K]);
    return (el.addEventListener(t, r, i), () => el.removeEventListener(t, r));
  }, [t, n, i]);
}
