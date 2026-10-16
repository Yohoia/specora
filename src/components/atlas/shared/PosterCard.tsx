'use client';
import type { RefObject, MouseEvent as ReactMouseEvent } from 'react';
import type { PosterProps, PosterCardHandle } from '@/lib/atlas/types';
// 源行号: mirror/_pretty/585-49979df09763ee1c.js:4-137 (module 6585)
import { forwardRef, useRef, useState, useEffect, useMemo, useImperativeHandle } from 'react';
import Image from 'next/image';
import clsx from 'clsx';
import { useGsapTicker } from '@/hooks/atlas/use-gsap-ticker';
import { lerp } from '@/lib/atlas/utils';
import { Shadow } from './Shadow';
import { Stamp } from './Stamp';
import { Frame } from './Frame';

function useInViewport(ref: RefObject<HTMLElement | null>) {
  const e = useRef<IntersectionObserver>(null);
  const [t, r] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    e.current = new IntersectionObserver((c) => {
      const [e2] = c;
      return r(e2.isIntersecting);
    });
    e.current.observe(ref.current);
    return () => e.current?.disconnect?.();
  }, [ref]);
  return t;
}

function usePrevious<T>(c: T) {
  const [e, t] = useState(c);
  const [r, s] = useState<T | null>(null);
  if (c !== e) {
    s(e);
    t(c);
  }
  return r;
}

export const PosterCard = forwardRef<
  PosterCardHandle,
  PosterProps & {
    priority?: boolean;
    flipType?: 'source' | 'destination';
    flipEnabled?: boolean;
    tiltEffect?: boolean;
  }
>(function PosterCard(c, e) {
  const {
    poster: t,
    priority: l = false,
    flipType: p = 'source',
    flipEnabled: v = true,
    tiltEffect: f = true,
  } = c;
  const x = useRef<HTMLElement>(null);
  const m = useRef<DOMRect>(null);
  const g = useRef({ x: 0, y: 0 });
  const j = useRef({ x: 0, y: 0 });
  const y = useInViewport(x);
  usePrevious(y);

  const z = (c: string) => (v ? { 'data-flip-id': `${t.slug}:${c}` } : {});
  const M = useMemo(
    () =>
      f
        ? {
            onMouseLeave: () => {
              m.current = null;
              x.current!.style.setProperty('--x-rotation', '0deg');
              x.current!.style.setProperty('--y-rotation', '0deg');
            },
            onMouseEnter: () => {
              m.current = x.current!.getBoundingClientRect();
            },
            onMouseMove: (c: ReactMouseEvent<HTMLElement>) => {
              m.current = x.current!.getBoundingClientRect();
              const e = c.clientX - m.current.left;
              const t = c.clientY - m.current.top;
              g.current = { x: e, y: t };
            },
          }
        : {},
    [f],
  );

  useImperativeHandle(e, () => ({
    applyTiltEffect(c: Pick<MouseEvent, 'clientX' | 'clientY'>) {
      if (!y) return;
      m.current = x.current!.getBoundingClientRect();
      const e = c.clientX - m.current.left;
      const t = c.clientY - m.current.top;
      g.current = { x: e, y: t };
    },
    stopTiltEffect() {
      m.current = null;
      x.current!.style.setProperty('--x-rotation', '0deg');
      x.current!.style.setProperty('--y-rotation', '0deg');
    },
    enterIfInViewport() {},
  }));

  useGsapTicker(() => {
    if (!y || !m.current) return;
    j.current = {
      x: lerp(j.current.x, g.current.x, 0.1),
      y: lerp(j.current.y, g.current.y, 0.1),
    };
    const c = j.current.x / m.current.width;
    const e = j.current.y / m.current.height;
    x.current!.style.setProperty('--x-rotation', `${(0.5 - e) * 8}deg`);
    x.current!.style.setProperty('--y-rotation', `${(c - 0.5) * 8}deg`);
    x.current!.style.setProperty('--x', `${100 * c}%`);
    x.current!.style.setProperty('--y', `${100 * e}%`);
  });

  return (
    <article
      ref={x}
      className={clsx(
        'relative aspect-[496/661]',
        'group/poster',
        '[perspective:800px]',
        'gsap:cover',
      )}
      {...M}
    >
      <div
        className={clsx(
          'absolute inset-0',
          'transition-transform will-change-transform duration-700 ease-linear hover:duration-1000 hover:ease-out',
          'sm:[transform:rotateX(var(--x-rotation))_rotateY(var(--y-rotation))]',
          'group-hover/poster:[transform:rotateX(var(--x-rotation))_rotateY(var(--y-rotation))_scale(1.02)]',
        )}
      >
        <Shadow
          className={clsx(
            'absolute z-0 top-4 left-8 w-[110%]',
            v ? { [`gsap:shadow/${p}`]: v } : {},
          )}
          {...z('shadow')}
        />
        <div
          className={clsx(
            'absolute inset-0 z-5',
            'overflow-hidden',
            v ? { [`gsap:poster/${p}`]: v } : {},
          )}
          {...z('poster')}
        >
          <Image
            fill
            loading={l ? 'eager' : 'lazy'}
            fetchPriority={l ? 'high' : 'low'}
            src={t.image}
            alt={t.name}
            className="object-cover gsap:image"
            aria-hidden="true"
            tabIndex={-1}
            sizes={f ? '50vw' : '25vw'}
          />
        </div>
        <Stamp
          poster={t}
          className={clsx(
            'absolute -inset-0 z-5',
            'overflow-hidden',
            v ? { [`gsap:stamp/${p}`]: v } : {},
            { 'text-[#5D8BBA]': '#5D8BBA' === t.bg },
          )}
          {...z('stamp')}
        />
        <Frame
          className={clsx(
            'absolute top-[-12%] left-[-12%] w-[124%] z-1',
            v ? { [`gsap:frame/${p}`]: v } : {},
          )}
          {...z('frame')}
        />
        <div
          className={clsx(
            'pointer-events-none absolute inset-0 opacity-0 z-5',
            'transition-opacity duration-700 ease-out',
            'bg-[radial-gradient(circle_at_var(--x)_var(--y),rgba(255,255,255,0.28)_10%,transparent_100%)]',
            'group-hover/poster:opacity-100',
          )}
        />
      </div>
    </article>
  );
});
