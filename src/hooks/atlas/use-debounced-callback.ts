'use client';

import { useEffect, useMemo } from 'react';
import { debounce } from '@/lib/atlas/debounce';

export function useDebouncedCallback<Args extends unknown[], Result>(
  callback: (...args: Args) => Result,
  delay = 500,
) {
  const delayed = useMemo(() => debounce(callback, delay), [callback, delay]);
  useEffect(() => () => delayed.cancel(), [delayed]);
  return delayed;
}
