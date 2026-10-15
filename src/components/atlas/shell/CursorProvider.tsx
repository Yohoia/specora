'use client';
import type { PropsWithChildren } from 'react';
import type { CursorState } from '@/lib/atlas/types';
// 源行号: mirror/_pretty/_app-bf3e08aca0650d4a.js:3216-3319 (module 8569)
import { createContext, useContext, useRef, useState, useMemo, useReducer } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { useGSAP } from '@gsap/react';
import clsx from 'clsx';
import { useMeasure } from '@/hooks/atlas/use-measure';
import { useGsapTicker } from '@/hooks/atlas/use-gsap-ticker';
import { useEvent } from '@/hooks/atlas/use-event';
import { lerp } from '@/lib/atlas/utils';

gsap.registerPlugin(Flip, useGSAP);

const h = createContext<{ setCursor: (state: Partial<CursorState>) => void }>({
  setCursor: () => {},
});

export function CursorProvider({ children }: PropsWithChildren) {
  const n = useRef<HTMLDivElement>(null);
  const [d, p] = useState(false);
  const { width: D, height: g } = useMeasure({ ref: n });
  const m = useRef({ x: -1, y: -1 });
  const _ = useRef({ x: -1, y: -1 });
  const [v, y] = useReducer((t: CursorState, e: Partial<CursorState>) => ({ ...t, ...e }), {
    x: null,
    y: null,
    indications: [],
  });
  const b = useMemo(() => ({ setCursor: y }), []);

  useGSAP(
    () => {
      if (!d) return;
      const e = gsap.utils.toArray<HTMLElement>('.gsap\\:cursor', n.current);
      const r = Flip.getState(e);
      e.forEach((t) => t.classList[v.indications.length > 0 ? 'add' : 'remove']('active'));
      n.current!.querySelector<HTMLElement>('.gsap\\:cursor\\/text')!.textContent =
        v.indications?.[0] ?? '';
      Flip.from(r, {
        duration: 0.8,
        toggleClass: 'flipping',
        simple: false,
        nested: true,
        ease: 'power4.out',
      });
    },
    { scope: n, dependencies: [v, d], revertOnUpdate: false },
  );

  useGsapTicker(() => {
    if (!D || !g) return;
    const t = m.current.x - D / 2;
    const e = m.current.y - g / 2;
    _.current = {
      x: lerp(_.current.x, t, v.x ? 0.1 : 0.26),
      y: lerp(_.current.y, e, v.y ? 0.1 : 0.26),
    };
    n.current!.style.transform = `translate3d(${_.current.x}px, ${_.current.y}px, 0)`;
  });

  useEvent('mousemove', (t) => {
    if (!d) p(true);
    if (v.x !== null && v.y !== null) {
      m.current = { x: v.x, y: v.y };
    } else {
      const { pageX: e, pageY: r } = t;
      const x = e - (window.pageXOffset || window.scrollX);
      const y2 = r - (window.pageYOffset || window.scrollY);
      m.current = { x, y: y2 };
    }
  });

  return (
    <h.Provider value={b}>
      {children}
      <div
        className={clsx(
          'fixed top-0 left-0 pointer-events-none z-10 pointer-fine',
          'mix-blend-screen',
          { 'opacity-0 invisible': !d },
        )}
        ref={n}
      >
        <span className={clsx('gsap:cursor', 'cursor')}>
          <span className="whitespace-nowrap gsap:cursor/text" />
        </span>
      </div>
    </h.Provider>
  );
}

export function useCursor() {
  return useContext(h);
}
