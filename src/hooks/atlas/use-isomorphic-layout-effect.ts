'use client';

import { useEffect, useLayoutEffect } from 'react';

// Browser hooks adapted from the reference runtime.

export const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;
