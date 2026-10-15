'use client';

import { useEffect, useRef, useMemo } from 'react';
import { debounce } from '@/lib/atlas/debounce';

// Browser hooks adapted from the reference runtime.

export // 内联 useDebouncedCallback（源站 1296 debounce + 9460 内嵌封装）
function useDebouncedCallback<Args extends unknown[], Result>(
  t: (...args: Args) => Result,
  e = 500,
) {
  const u = useRef<ReturnType<typeof debounce<Args, Result, unknown>> | undefined>(undefined);
  useEffect(() => () => u.current?.cancel(), []);
  const s = useMemo(() => {
    const debounced = debounce(t, e, void 0);
    const r = (...args: Args) => debounced(...args);
    r.cancel = () => debounced.cancel();
    r.isPending = () => !!u.current;
    r.flush = () => debounced.flush();
    return r;
  }, [t, e]);
  useEffect(() => {
    u.current = debounce(t, e, void 0);
  }, [t, e]);
  return s;
}
