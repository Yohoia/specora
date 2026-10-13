'use client';
// 源行号: mirror/_pretty/_app-bf3e08aca0650d4a.js:3696-3711 (module 88) + 5544-5669 (module 9460)
import { useEffect, useLayoutEffect, useState, useRef, useCallback, useMemo } from 'react';
import type { RefObject } from 'react';
import gsap from 'gsap';
import { debounce } from '@/lib/atlas/debounce';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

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

/** module 9460 (yU): ResizeObserver 尺寸 hook */
interface MeasuredSize {
  width: number | undefined;
  height: number | undefined;
}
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
        f.current ? f.current(t) : canSet() && setState(t);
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

/** module 9460 (iP): window 尺寸 hook（debounce 500ms 默认） */
export function useViewportSize(t: { initializeWithValue?: boolean; debounceDelay?: number } = {}) {
  let { initializeWithValue = true } = t;
  const isServer = typeof window === 'undefined';
  isServer && (initializeWithValue = false);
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

// 内联 useDebouncedCallback（源站 1296 debounce + 9460 内嵌封装）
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
