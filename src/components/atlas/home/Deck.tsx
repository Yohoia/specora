'use client';

import { useRef, useState, useEffect, useMemo, Fragment } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import clsx from 'clsx';
import normalizeWheel from 'normalize-wheel';
import { useGsapTicker } from '@/hooks/atlas/use-gsap-ticker';
import { useEvent } from '@/hooks/atlas/use-event';
import { useViewportSize } from '@/hooks/atlas/use-viewport-size';
import { lerp, absoluteModulo } from '@/lib/atlas/utils';
import { usePreviousPath } from '@/lib/atlas/store';
import { useCursor } from '@/components/atlas/shell/CursorProvider';
import HomeBrandIntro from './HomeBrandIntro';
import type { ItemsProps, TitleTrackHandle, BackgroundHandle, SlideHandle } from './types';
import { ThemeColor } from './ThemeColor';
import { BackgroundBlender } from './BackgroundBlender';
import { Slide } from './Slide';
import { TitleTrack } from './TitleTrack';

gsap.registerPlugin(useGSAP);

// Extracted from HomePage.tsx; preserve the existing animation selectors and timing.

/* ===== E: Deck 控制器（源 L771-952） ===== */
export function Deck(e: ItemsProps) {
  const { items: t } = e;
  const [n, s] = useState(0);
  const [r, i] = useState(false);
  const [o, p] = useState(false);
  const d = useRef<HTMLElement>(null);
  const g = useRef<HTMLDivElement>(null);
  const f = useRef<TitleTrackHandle>(null);
  const m = useRef<BackgroundHandle>(null);
  const h = useRef<(SlideHandle | null)[]>([]);
  const x = useRef(0);
  const b = useRef(0);
  const j = useRef(0);
  const R = useRef(0);
  const S = useRef(0);
  const O = useRef(false);
  const { previousPath: F } = usePreviousPath();
  const fromDiscover = F?.replace(/\/$/, '') === '/discover';
  const entering = useRef(!F || fromDiscover);
  const lastDrawnPosition = useRef<number | null>(null);
  const { width: C } = useViewportSize();
  const { setCursor: M } = useCursor();
  const E = useMemo(() => {
    const e = t.findIndex(({ slug: t }) => '/systems/' + t === F);
    return -1 === e ? 0 : e;
  }, [F, t]);

  function Q(e: MouseEvent | TouchEvent) {
    if (entering.current || o) return;
    O.current = true;
    d.current!.style.cursor = 'grabbing';
    b.current = j.current;
    const t = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const n = 'touches' in e ? e.touches[0].clientY : e.clientY;
    S.current = Math.sqrt(Math.pow(t, 2) + Math.pow(n, 2));
  }

  function H(e: MouseEvent | TouchEvent) {
    if (!O.current) return;
    releaseDrag();
    const t = 'changedTouches' in e ? e.changedTouches[0].clientX : e.clientX;
    const a = 'changedTouches' in e ? e.changedTouches[0].clientY : e.clientY;
    const s = 'mouse' === e.type ? 0.01 : 0.04;
    (function advance(e: number) {
      const t = D(e);
      if (G(e, 1)) V(t);
      else R.current = x.current * n;
    })(-1 * (S.current - Math.sqrt(Math.pow(t, 2) + Math.pow(a, 2))) * s);
  }

  function releaseDrag() {
    d.current!.style.cursor = 'grab';
    O.current = false;
    g.current!.style.pointerEvents = 'auto';
  }

  function cancelDrag() {
    if (!O.current) return;
    releaseDrag();
    R.current = x.current * n;
  }

  function I(e: MouseEvent | TouchEvent) {
    if (!O.current) return;
    const t = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const n = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const a = -1 * (S.current - Math.sqrt(Math.pow(t, 2) + Math.pow(n, 2)));
    // Q1: console.log 照抄

    Math.abs(a) > 1 && (g.current!.style.pointerEvents = 'none');
    const s = 'mouse' === e.type ? 0.4 : 0.62;
    R.current = b.current + a * s;
  }

  function D(e: number) {
    return Math.sign(e);
  }

  function G(e: number, t = 1.4) {
    return Math.abs(e) >= t;
  }

  function V(e: number) {
    if (entering.current || o) return null;
    if (!r) {
      M({ indications: [] });
      i(true);
    }
    let a = n;
    let l = n + e;
    if (1 === l) {
      const e = -1 * t.length;
      f.current!.reset();
      m.current!.blend(n, e);
      const s = -1 * x.current * t.length - 1;
      R.current = s;
      j.current = s;
      a = e;
      l = e + 1;
    }
    if ((f.current!.next(l), m.current!.blend(a, l), -1 === e)) {
      const e = 0 === absoluteModulo(l, t.length);
      const n = 1 === absoluteModulo(l, t.length);
      h.current[absoluteModulo(a, t.length)]!.unrollTrack();
      h.current[absoluteModulo(l, t.length)]!.drawTrack(1);
      e && h.current[t.length]!.drawTrack(1);
      n && h.current[t.length]!.unrollTrack();
    } else {
      const e = 0 === absoluteModulo(a, t.length);
      const n = 1 === absoluteModulo(a, t.length);
      h.current[absoluteModulo(a, t.length)]!.unrollTrack();
      h.current[absoluteModulo(l, t.length)]!.drawTrack(-1);
      e && h.current[t.length]!.unrollTrack();
      n && h.current[t.length]!.drawTrack(1);
    }
    const c = x.current * l;
    R.current = c;
    s(l);
  }

  function W() {
    const width = h.current[0]!.getWidth()!;
    if (x.current) {
      // A selection is an index, not a pixel offset from the previous viewport.
      // Rebase the artwork and title together when the layout changes.
      j.current = R.current = width * n;
      f.current?.set(n);
    }
    x.current = width;
    lastDrawnPosition.current = null;
  }

  useEvent('menu-enter', () => {
    entering.current = false;
  });

  useEvent(
    'wheel',
    function onWheel(e) {
      const t = normalizeWheel(e);

      (function advance(e: number) {
        const t = D(e);
        const n = Math.abs(j.current - R.current) < 0.2 * x.current;
        G(e) && n && V(t);
      })(-1 * t.spinY);
    },
    void 0,
    { passive: true },
  );

  useEvent(
    'keydown',
    function onKey(e) {
      switch (e.key) {
        case 'ArrowLeft':
          V(1);
          break;
        case 'ArrowRight':
          V(-1);
      }
    },
    void 0,
    { passive: true },
  );

  useEvent('mousedown', Q, d);
  useEvent('mousemove', I);
  useEvent('mouseup', H);
  useEvent('touchstart', Q, d);
  useEvent('touchmove', I, d);
  useEvent('touchend', H);
  useEvent('touchcancel', cancelDrag);
  useEvent('blur', cancelDrag);
  useEvent('resize', W);
  useEffect(() => {
    x.current = h.current[0]!.getWidth()!;
  }, []);

  useGSAP(
    () => {
      if (!fromDiscover) return;
      M({ indications: ['Drag'] });
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        entering.current = false;
        return;
      }
      entering.current = true;
      gsap.set(g.current, { pointerEvents: 'none' });
      // Animate artwork inside each slide; the carousel owns the slide geometry,
      // and the fixed Flip layers must not acquire a transformed ancestor.
      gsap
        .timeline({
          defaults: { ease: 'power2.out', clearProps: 'transform,opacity,visibility' },
          onComplete: () => {
            entering.current = false;
            gsap.set(g.current, { clearProps: 'pointerEvents' });
            h.current[0]?.drawTrack(1);
          },
        })
        .from(
          [0, 1, 2].map((index) => `[data-current='${index}'].gsap\\:slide .gsap\\:cover`),
          { autoAlpha: 0, y: 32, duration: 0.9, stagger: 0.07 },
          0,
        )
        .from(
          '.reference-home-titles .gsap\\:title\\/source',
          { autoAlpha: 0, y: 22, duration: 0.95 },
          0.08,
        )
        .from('.gsap\\:track', { autoAlpha: 0, duration: 0.9 }, 0.12);
    },
    { scope: d },
  );

  useEffect(() => {
    if (!F || fromDiscover || (M({ indications: ['Drag'] }), -1 === E)) return;
    const e = -1 * E;
    m.current!.set(e);
    f.current!.set(e);
    const entrance = gsap.from(
      [
        `[data-current='${E}'].gsap\\:slide .gsap\\:cover`,
        `[data-current='${E + 2}'].gsap\\:slide .gsap\\:cover`,
      ],
      {
        y: (e) => (e % 2 == 0 ? -1 * window.innerHeight : window.innerHeight),
        duration: 0.84,
        ease: 'power4.out',
        onComplete: () => {
          h.current[absoluteModulo(n, t.length)]!.unrollTrack();
          h.current[absoluteModulo(e, t.length)]!.drawTrack(1);
        },
      },
    );
    const a = x.current * e;
    j.current = a;
    R.current = a;
    // Synchronize the returned brand with the restored GSAP geometry once on mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    s(e);
    return () => {
      // React can replay this effect on mount. Restore the original card positions
      // before rebuilding a from-tween, rather than keeping its offscreen start.
      entrance.revert();
    };
    // Subsequent carousel selection must not replay this return entrance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useGsapTicker((e, n) => {
    if (!g.current || o) return;

    j.current = lerp(j.current, R.current, 0.06 * n * ((C ?? 0) > 1024 ? 0.08 : 0.1));
    if (Math.abs(j.current - R.current) < 0.01) j.current = R.current;
    // Idle cards must not overwrite the entrance's opacity every frame, or
    // repeatedly allocate GSAP setters while the fullscreen layer is moving.
    if (lastDrawnPosition.current === j.current) return;
    lastDrawnPosition.current = j.current;
    const a = gsap.utils.unitize((e: number) => Math.round(e % (x.current * t.length)).toFixed(2));
    gsap.set(g.current, { x: j.current, modifiers: { x: a } });
    h.current.forEach((e, t) => {
      const n = Number(gsap.getProperty(g.current, 'x')) + x.current * (t - 1);
      e?.moveAlongPath(n);
    });
  });

  return (
    <Fragment>
      <ThemeColor content={t[E].bg} />
      <section id="page-content" ref={d} className="fixed inset-0 overflow-hidden cursor-grab">
        <BackgroundBlender ref={m} items={t} />
        <div className="reference-home-shade" aria-hidden="true" />
        <div className="reference-home-stage">
          <div
            ref={g}
            id="walk-path"
            className={clsx(
              'relative z-1 h-full flex items-center flex-nowrap reference-home-posters',
              '-left-[30vw] w-[80vw]',
              'lg:-left-[10vw] lg:w-[120vw]',
            )}
          >
            {[t[t.length - 1], ...t, t[0], t[1 % t.length]].map((e, s) => (
              <Slide
                key={s}
                index={s}
                poster={e}
                current={absoluteModulo(n, t.length) + 1 === s || t.length === s - 1}
                ref={(e) => {
                  h.current[s] = e;
                }}
                onPageTransitionStart={() => {
                  p(true);
                }}
              />
            ))}
          </div>
          <TitleTrack ref={f} items={t} exiting={o} />
        </div>
        <HomeBrandIntro />
        <FlipHeroLazy className="reference-home-flip" poster={t[absoluteModulo(n, t.length)]} />
      </section>
    </Fragment>
  );
}

const FlipHeroLazy = dynamic(
  () => import('@/components/atlas/shared/FlipHero').then((e) => e.FlipHero),
  {
    ssr: false,
  },
);
