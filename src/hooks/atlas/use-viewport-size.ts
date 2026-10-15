'use client';

import { useState } from 'react';
import type { MeasuredSize } from './types';
import { useDebouncedCallback } from './use-debounced-callback';
import { useEvent } from './use-event';
import { useIsomorphicLayoutEffect } from './use-isomorphic-layout-effect';

// Browser hooks adapted from the reference runtime.

/** module 9460 (iP): window 尺寸 hook（debounce 500ms 默认） */
export function useViewportSize(t: { initializeWithValue?: boolean; debounceDelay?: number } = {}) {
  let { initializeWithValue = true } = t;
  const isServer = typeof window === 'undefined';
  if (isServer) initializeWithValue = false;
  const [n, o] = useState<MeasuredSize>(() =>
    initializeWithValue
      ? { width: window.innerWidth, height: window.innerHeight }
      : { width: undefined, height: undefined },
  );
  const a = useDebouncedCallback(o, t.debounceDelay);
  function l() {
    (t.debounceDelay ? a : o)({
      width: window.innerWidth,
      height: window.innerHeight,
    });
  }
  useEvent('resize', l);
  useIsomorphicLayoutEffect(() => l(), []);
  return n;
}
