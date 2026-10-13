'use client';
import type { BrandPoster, PosterProps, PosterCardHandle } from '@/lib/atlas/types';
import type { TransitionLinkProps } from './TransitionLink';
type GridItemProps = Omit<TransitionLinkProps, 'href'> &
  PosterProps & {
    index: number;
    onPageTransitionStart?: () => void;
    onPageTransitionEnd?: () => void;
  };
interface GridGeometry {
  boxWidth: number;
  boxHeight: number;
  gutter: number;
  horizSpacing: number;
  vertSpacing: number;
  horizOffset: number;
  vertOffset: number;
  winMidX: number;
  winMidY: number;
  imgMidIndex: number;
  rowMidIndex: number;
}
// 源行号: mirror/_pretty/413.323520dcef12f1e4.js:93-519 (module 4413)
// 5 行 × 16 列无限拖拽网格（Draggable + Inertia + 近点缩放 + 行列回绕）
import { forwardRef, useRef, useState, useMemo, useEffect, useReducer } from 'react';
import Link from '@/components/atlas/TransitionLink';
import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { useGSAP } from '@gsap/react';
import { Flip } from 'gsap/Flip';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import clsx from 'clsx';
import { useEvent } from '@/lib/atlas/hooks';
import { moveArrayItem } from '@/lib/atlas/utils';
import { usePageTransition } from '@/components/atlas/PageTransition';
import { PosterCard } from '@/components/atlas/PosterCard';
import { FlipHero } from '@/components/atlas/FlipHero';
import { useCursor } from '@/components/atlas/CursorProvider';

gsap.registerPlugin(Flip, DrawSVGPlugin);

const GridItem = forwardRef<PosterCardHandle, GridItemProps>(function GridItem(e, t) {
  const {
    poster: r,
    index: o,
    onClick: l,
    onPageTransitionStart: c,
    onPageTransitionEnd: p,
    ...d
  } = e;
  const u = useRef<HTMLAnchorElement>(null);
  const { createPageTransition: m } = usePageTransition();
  return (
    <Link
      ref={u}
      scroll={false}
      href={`/systems/${r.slug}`}
      data-current={o}
      title={r.name.replace('\n', ' ')}
      onClick={(e) => {
        l?.(e);
        gsap.matchMedia().add(
          {
            isDesktop: '(min-width: 1024px)',
            isMobile: '(max-width: 1023px)',
          },
          (t) => {
            const a = t.conditions?.isDesktop;
            const s = gsap.timeline({
              paused: true,
              delay: a ? 0.4 : 0,
              onStart: c,
              onComplete: p,
            });
            const o = gsap.utils.toArray<HTMLMetaElement>('meta[name="theme-color"]')[0];
            gsap.set(document.body, { overflow: 'clip' });
            const l = gsap.utils.selector(e.currentTarget);
            s.add(() => {
              const e = Flip.getState([
                ...l('.gsap\\:poster\\/source'),
                '.gsap\\:poster\\/destination',
              ]);
              const t = Flip.getState([
                ...l('.gsap\\:frame\\/source'),
                '.gsap\\:frame\\/destination',
              ]);
              const r = Flip.getState([
                ...l('.gsap\\:stamp\\/source'),
                '.gsap\\:stamp\\/destination',
              ]);
              const a = Flip.getState([
                ...l('.gsap\\:shadow\\/source'),
                '.gsap\\:shadow\\/destination',
              ]);
              l(
                '.gsap\\:poster\\/source, \n               .gsap\\:title\\/source,\n               .gsap\\:frame\\/source,\n               .gsap\\:stamp\\/source,\n               .gsap\\:shadow\\/source',
              ).forEach((e) => e.classList.add('active'));
              gsap.utils
                .toArray<Element>(
                  '.gsap\\:poster\\/destination, \n               .gsap\\:title\\/destination, \n               .gsap\\:frame\\/destination,\n               .gsap\\:stamp\\/destination,\n               .gsap\\:shadow\\/destination',
                )
                .forEach((e) => e.classList.add('active'));
              s.add(
                Flip.from(e, {
                  scale: false,
                  simple: false,
                  duration: 2.02,
                  stagger: 0.064,
                  toggleClass: 'flipping',
                  ease: 'expo.inOut',
                }),
                'start',
              );
              s.add(
                Flip.from(t, {
                  scale: true,
                  simple: false,
                  duration: 2,
                  toggleClass: 'flipping',
                  ease: 'expo.inOut',
                }),
                'start',
              );
              s.add(
                Flip.from(r, {
                  scale: true,
                  simple: false,
                  duration: 2,
                  toggleClass: 'flipping',
                  ease: 'expo.inOut',
                }),
                'start',
              );
              s.add(
                Flip.from(a, {
                  scale: true,
                  simple: false,
                  duration: 2.064,
                  toggleClass: 'flipping',
                  ease: 'expo.inOut',
                }),
                'start',
              );
              // The clicked brand replaces FlipHero's keyed DOM after this click.
              // Resolve its live nodes when the exit starts, after React commits.
              const destination = document.querySelector('.gsap\\:poster\\/destination')!;
              const hero = gsap.utils.selector(destination.closest('aside')!);
              s.to(
                hero('.gsap\\:stamp\\/destination g'),
                {
                  y: (e) => (e % 2 == 0 ? -1 : 1) * 180,
                  autoAlpha: 0,
                  duration: 1.86,
                  ease: 'expo.inOut',
                },
                'start',
              );
              // Original chunk 413 lines 185–194: both title lines enter with the stamp.
              s.from(
                hero('.gsap\\:name'),
                {
                  y: (e) => (e === 0 ? -1 : 1) * window.innerHeight,
                  duration: 1.86,
                  stagger: 0.1,
                  ease: 'expo.inOut',
                },
                'start',
              );
              s.from(
                hero('.gsap\\:location'),
                { y: 80, duration: 1.4, autoAlpha: 0, ease: 'expo.inOut' },
                'start+=0.67',
              );
            });
            s.to(
              { color: o!.getAttribute('content') },
              {
                color: r.bg,
                duration: 0.4,
                ease: 'none',
                onUpdate() {
                  o?.setAttribute('content', this.targets()[0].color);
                },
              },
              'start+=1',
            );
            const d = gsap.utils.toArray<Element>('.gsap\\:row');
            const u = e.currentTarget.closest<HTMLElement>('.gsap\\:row')!;
            const g = gsap.utils.toArray<Element>('.gsap\\:item', u);
            const x = e.currentTarget.closest<HTMLElement>('.gsap\\:item')!;
            const w = d.indexOf(u);
            const y = g.indexOf(x);
            d.forEach((e, t) => {
              if (t === w) return;
              const r = Number(gsap.getProperty(e, 'y'));
              const a = Number(gsap.getProperty(u, 'y'));
              r < a
                ? s.to(
                    e,
                    { y: () => r - window.innerWidth, ease: 'power4.inOut', duration: 1.86 },
                    'start',
                  )
                : r > a &&
                  s.to(
                    e,
                    { y: () => r + window.innerWidth, ease: 'power4.inOut', duration: 1.86 },
                    'start',
                  );
            });
            g.forEach((e, t) => {
              if (t === y) return;
              const r = Number(gsap.getProperty(e, 'x'));
              const a = Number(gsap.getProperty(x, 'x'));
              r < a
                ? s.to(
                    e,
                    { x: () => r - window.innerWidth, ease: 'power4.inOut', duration: 1.86 },
                    'start',
                  )
                : r > a &&
                  s.to(
                    e,
                    { x: () => r + window.innerWidth, ease: 'power4.inOut', duration: 1.86 },
                    'start',
                  );
            });
            s.set(document.body, { overflow: 'auto' });
            m(s);
          },
        );
      }}
      className={clsx('block relative z-1', 'gsap:slide')}
      {...d}
    >
      <PosterCard ref={t} poster={r} priority={o < 4} tiltEffect={false} />
      <span className="reference-brand-caption">{r.system.name}</span>
    </Link>
  );
});

export function InfiniteGrid(e: { items: BrandPoster[] }) {
  const { items: t } = e;
  const r = t.length;
  const { setCursor: l } = useCursor();
  const u = useMemo(
    () => Array.from([, , , , ,].keys()).map(() => gsap.utils.shuffle([...t])),
    [t],
  );
  const g = useRef<HTMLDivElement>(null);
  const f = useRef<Element | null>(null);
  const h = useRef<(PosterCardHandle | null)[][]>(Array.from([, , , , ,], () => Array(r)));
  const m = useRef<(HTMLDivElement | null)[]>([]);
  const x = useRef<(HTMLDivElement | null)[][]>(Array.from([, , , , ,], () => Array(r)));
  const w = useRef(false);
  const [M, N] = useState([0, 0]);
  const [P, j] = useReducer((e: GridGeometry, t: Partial<GridGeometry>) => ({ ...e, ...t }), {
    boxWidth: 0,
    boxHeight: 0,
    gutter: 10,
    horizSpacing: 0,
    vertSpacing: 0,
    horizOffset: 0,
    vertOffset: 0,
    winMidX: 0,
    winMidY: 0,
    imgMidIndex: Math.floor(r / 2),
    rowMidIndex: Math.floor(2.5),
  });

  const E = () => {
    let e = -1;
    let t = -1;
    x.current.forEach((r, a) => {
      r.forEach((r, i) => {
        if (f.current!.isSameNode(r)) {
          e = a;
          t = i;
        }
      });
    });
    if (-1 !== e) {
      if (e < P.rowMidIndex)
        for (let t = e; t < P.rowMidIndex; t++) {
          const e = Number(gsap.getProperty(m.current[0], 'y'));
          if (m.current.length % 2 == 1) {
            const t = m.current[m.current.length - 1];
            if ('true' === t!.dataset.offset) {
              gsap.set(t, { y: e - P.gutter - P.boxHeight, x: '+=' + P.boxWidth / 2 });
              t!.dataset.offset = 'false';
            } else {
              gsap.set(t, { y: e - P.gutter - P.boxHeight, x: '-=' + P.boxWidth / 2 });
              t!.dataset.offset = 'true';
            }
          } else gsap.set(m.current[m.current.length - 1], { y: e - P.gutter - P.boxHeight });
          moveArrayItem(x.current, x.current.length - 1, 0);
          moveArrayItem(m.current, m.current.length - 1, 0);
        }
      else if (e > P.rowMidIndex)
        for (let t = P.rowMidIndex; t < e; t++) {
          const e = gsap.getProperty(m.current[m.current.length - 1], 'y') as number;
          if (m.current.length % 2 == 1) {
            const t = m.current[0];
            if ('true' === t!.dataset.offset) {
              gsap.set(t, { y: e + P.gutter + P.boxHeight, x: '-=' + P.boxWidth / 2 });
              t!.dataset.offset = 'false';
            } else {
              gsap.set(t, { y: e + P.gutter + P.boxHeight, x: '+=' + P.boxWidth / 2 });
              t!.dataset.offset = 'true';
            }
          } else gsap.set(m.current[0], { y: e + P.gutter + P.boxHeight });
          moveArrayItem(x.current, 0, x.current.length - 1);
          moveArrayItem(m.current, 0, m.current.length - 1);
        }
      if (t < P.imgMidIndex)
        for (let e = 0; e < m.current.length; e++) {
          const r = x.current[e];
          for (let e = t; e < P.imgMidIndex; e++) {
            const e2 = Number(gsap.getProperty(r[0], 'x'));
            gsap.set(r[r.length - 1], { x: e2 - P.gutter - P.boxWidth });
            moveArrayItem(r, r.length - 1, 0);
          }
        }
      else if (t > P.imgMidIndex)
        for (let e = 0; e < m.current.length; e++) {
          const a = x.current[e];
          for (let e = P.imgMidIndex; e < t; e++) {
            const e2 = gsap.getProperty(a[r - 1], 'x') as number;
            gsap.set(a[0], { x: e2 + P.gutter + P.boxWidth });
            moveArrayItem(a, 0, a.length - 1);
          }
        }
    }
  };

  const A = () => {
    document.elementsFromPoint(P.winMidX, P.winMidY).forEach((e) => {
      if (e.matches('.gsap\\:item') && !f.current!.isSameNode(e)) {
        f.current = e;
        E();
      }
    });
  };

  const Z = () => {
    const e = window.innerWidth;
    const t = window.innerHeight;
    const r = e >= 1024 ? 0.18 * e : 0.4 * e;
    const a = (661 / 496) * r;
    const i = e >= 1024 ? 0.068 * e : 0.1 * e;
    const s = e / 2;
    const o = t / 2;
    const l = r + i;
    const c = a + i;
    const p = -(P.imgMidIndex * l + r / 2) + s;
    const d = -(P.rowMidIndex * c + a / 2) + o;
    gsap.set(g.current, { x: 0, y: 0 });
    m.current.forEach((e, t) => {
      gsap.set(e, {
        attr: {
          'data-offset': function () {
            return t % 2 == 0 ? 'false' : 'true';
          },
        },
        x: function () {
          return t % 2 == 0 ? p : p - r / 2;
        },
        y: function () {
          return t * c + d;
        },
      });
      gsap.set(gsap.utils.toArray<Element>('.gsap\\:item', e), {
        width: r,
        height: a,
        x: function (e) {
          return e * l;
        },
      });
    });
    j({
      winMidX: s,
      winMidY: o,
      boxWidth: r,
      boxHeight: a,
      gutter: i,
      horizSpacing: l,
      vertSpacing: c,
      horizOffset: p,
      vertOffset: d,
    });
  };

  function O(e: number, t: number, r: number, a: number) {
    return (
      1 -
      Math.sqrt(Math.pow(r - e, 2) + Math.pow(a - t, 2)) /
        Math.sqrt(Math.pow(window.innerWidth, 2) + Math.pow(window.innerHeight, 2))
    );
  }

  const I = () => {
    h.current.forEach((e) => {
      e.forEach((e) => {
        e?.stopTiltEffect();
      });
    });
  };

  const W = (e: [number, number]) => {
    const [t, r] = e;
    g.current!.style.pointerEvents = 'none';
    w.current = true;
    I();
    N([t, r]);
  };

  useGSAP(
    () => {
      gsap.set('.gsap\\:container', { willChange: 'transform' });
      f.current =
        gsap.utils.toArray<Element>('.gsap\\:item')[(P.rowMidIndex - 1) * r + P.imgMidIndex];
      gsap.set(document.body, { margin: 0, overflow: 'clip' });
      Draggable.create('.gsap\\:container', {
        trigger: '.gsap\\:mask, .gsap\\:container',
        dragResistance: 0.4,
        resistance: 400,
        inertia: true,
        dragClickables: true,
        allowEventDefault: true,
        onPress() {
          if (this.deltaX + this.deltaY < 0.1) return;
          const e = this.pointerX + P.boxWidth / 2;
          const t = this.pointerY + P.boxHeight / 2;
          gsap.utils.toArray<Element>('.gsap\\:item').forEach((r) => {
            const a = O(
              e,
              t,
              r.getBoundingClientRect().left + P.boxWidth / 2,
              r.getBoundingClientRect().top + P.boxHeight / 2,
            );
            a < 0 || gsap.to(r, { scale: gsap.utils.clamp(0.48, 1, a), ease: 'sine' });
          });
        },
        onDrag() {
          w.current = true;
          const e = this.pointerX + P.boxWidth / 2;
          const t = this.pointerY + P.boxHeight / 2;
          gsap.utils.toArray<Element>('.gsap\\:item').forEach((r) => {
            const a = O(
              e,
              t,
              r.getBoundingClientRect().left + P.boxWidth / 2,
              r.getBoundingClientRect().top + P.boxHeight / 2,
            );
            a < 0 || gsap.to(r, { scale: gsap.utils.clamp(0.42, 1, a + 0.12), ease: 'sine' });
          });
          I();
          A();
        },
        onRelease() {
          w.current = false;
          l({ indications: [] });
          gsap.killTweensOf('.gsap\\:item');
          gsap.to('.gsap\\:item', { scale: 1, ease: 'sine' });
        },
        onThrowUpdate: A,
        onDragEnd: A,
      });
    },
    { scope: g, dependencies: [A] },
  );

  useEvent('resize', Z);
  useEvent('mousemove', (e) => {
    h.current.forEach((t) => {
      t.forEach((t) => {
        w.current || null == t || t.applyTiltEffect(e);
      });
    });
  });
  // Initialize once per result set; resize events handle subsequent measurements.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(Z, []);

  useEffect(() => {
    if (!P.boxWidth) return;
    const e = gsap.timeline();
    const t = gsap.utils.toArray<Element>('.gsap\\:cover', g.current);
    const r = new IntersectionObserver(function (t) {
      t.forEach((t) => {
        if (t.isIntersecting) {
          if (1 !== Number(gsap.getProperty(g.current, 'autoAlpha')))
            e.set(g.current, { autoAlpha: 1 }, 0);
          e.fromTo(
            t.target,
            { autoAlpha: 0, scale: gsap.utils.random(0.5, 0.9) },
            {
              autoAlpha: 1,
              scale: 1,
              delay: 0.02 * gsap.utils.random(1, 30),
              duration: 1.2,
              ease: 'power4.out',
            },
            0,
          );
        }
      });
      r.disconnect();
    });
    t.forEach((e) => r.observe(e));
    e.add(() => {
      l({ indications: ['Drag'] });
      window.dispatchEvent(new Event('menu-enter'));
    }, '+=1');
  }, [P, l]);

  return (
    <div ref={g} className="gsap:hidden">
      {useMemo(
        () => (
          <>
            <div className={clsx('fixed w-screen h-lvh left-0 top-0', 'gsap:mask')} />
            <div className="gsap:container">
              {Array.from([, , , , ,].keys()).map((e, s) => (
                <div
                  key={s}
                  ref={(e) => {
                    m.current[s] = e;
                  }}
                  className={clsx('absolute', 'gsap:row')}
                >
                  {Array.from(Array(r).keys()).map((e, r2) => (
                    <div
                      key={s + '_' + r2}
                      ref={(e) => {
                        x.current[s][r2] = e;
                      }}
                      className={clsx('absolute top-0 left-0', 'gsap:item')}
                      data-title={u[s][r2].name}
                    >
                      <GridItem
                        ref={(e) => {
                          h.current[s][r2] = e;
                        }}
                        index={r2}
                        poster={u[s][r2]}
                        onClick={() => W([s, r2])}
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </>
        ),
        // The keyed grid owns these DOM nodes for its lifetime; GSAP recycles them.
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [],
      )}
      <FlipHero poster={u[M[0]][M[1]]} />
    </div>
  );
}

gsap.registerPlugin(Draggable, InertiaPlugin, useGSAP);
