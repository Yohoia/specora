'use client';
import type { BrandPoster, PosterProps, PosterItemsProps } from '@/lib/atlas/types';
import type { TransitionLinkProps } from './TransitionLink';
interface ItemsProps {
  items: BrandPoster[];
}
interface TitleTrackHandle {
  next(index: number): void;
  set(index: number): void;
  reset(): void;
}
interface BackgroundHandle {
  blend(from: number, to: number): void;
  set(index: number): void;
}
interface SlideHandle {
  setTrack(): void;
  drawTrack(direction: number): void;
  unrollTrack(): void;
  getWidth(): number | undefined;
  moveAlongPath(offset: number): void;
  parallax(): void;
}
type SlideProps = Omit<TransitionLinkProps, 'href'> &
  PosterProps & {
    index: number;
    current: boolean;
    onPageTransitionStart?: () => void;
    onPageTransitionEnd?: () => void;
  };
// 源行号: mirror/_pretty/index-cc04d34b119f8e28.js:161-971 (module 5674)
// 首页: 入场动画 + 无限拖拽画廊 + Flip 页面转场
import {
  forwardRef,
  useRef,
  useState,
  useEffect,
  useMemo,
  useImperativeHandle,
  Fragment,
} from 'react';
import Link from '@/components/atlas/TransitionLink';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Flip } from 'gsap/Flip';
import SplitText from 'gsap/SplitText';
import clsx from 'clsx';
import normalizeWheel from 'normalize-wheel';
import { useGsapTicker, useEvent, useViewportSize } from '@/lib/atlas/hooks';
import { lerp, absoluteModulo } from '@/lib/atlas/utils';
import { usePreviousPath } from '@/lib/atlas/store';
import { useCursor } from '@/components/atlas/CursorProvider';
import { PosterCard } from '@/components/atlas/PosterCard';
import { EntryHero } from './home/EntryHero';
import HomeBrandIntro from '@/components/atlas/HomeBrandIntro';
const TrackPathLazy = dynamic(
  () => import('@/components/atlas/TrackPath').then((e) => e.TrackPath),
  { ssr: false },
);

gsap.registerPlugin(Flip, SplitText, useGSAP);

const LeavePoster = dynamic(
  () => import('@/components/atlas/LeavePoster').then((e) => e.LeavePoster),
  { ssr: false },
);
const LeaveDiscover = dynamic(
  () => import('@/components/atlas/LeaveDiscover').then((e) => e.LeaveDiscover),
  { ssr: false },
);

/* ===== T: 标题横幅（源 L437-520） ===== */
const TitleTrack = forwardRef<TitleTrackHandle, ItemsProps & { exiting?: boolean }>(
  function TitleTrack(e, t) {
    const { items: n, exiting = false } = e;
    const s = useRef<HTMLDivElement>(null);
    const r = useRef(0);
    const i = useRef(0);
    const { width: o } = useViewportSize();
    useImperativeHandle(
      t,
      () => ({
        next: (e: number) => {
          r.current = window.innerWidth * e;
        },
        set: (e: number) => {
          r.current = window.innerWidth * e;
          i.current = r.current;
        },
        reset: () => {
          r.current = -1 * window.innerWidth * n.length - 1;
          i.current = r.current;
        },
      }),
      [n.length],
    );
    useGSAP(
      () => {
        new SplitText('.gsap\\:name', { type: 'chars' });
      },
      { scope: s, revertOnUpdate: true },
    );
    useGsapTicker((e, t) => {
      if (exiting) return;
      i.current = lerp(i.current, r.current, 0.06 * t * ((o ?? 0) > 1024 ? 0.072 : 0.1));
      gsap.context(() => {
        const e = gsap.utils.unitize((e: number) =>
          Math.round(e % (window.innerWidth * n.length + 2)),
        );
        gsap.set('.gsap\\:line', {
          x: (e) => (e % 2 ? -1 * i.current : i.current),
          modifiers: { x: e },
        });
      }, [s]);
    });
    return (
      <div
        ref={s}
        className={clsx(
          'fixed inset-0 z-0 reference-home-titles',
          'flex flex-col justify-between text-center',
          'pt-28 pb-14',
          'lg:pt-20 lg:pb-8',
          'pointer-events-none',
        )}
      >
        <div className={clsx('flex flex-nowrap', 'gsap:line')}>
          {[...n, n[0]].map((e, t) => (
            <div
              key={t}
              className={clsx('ml-title whitespace-nowrap preview w-full flex-none')}
              style={{ color: e.fg }}
              data-current={t + 1}
            >
              <span
                className={clsx('inline-block', 'gsap:name', 'gsap:title/source')}
                data-flip-id={`${e.slug}:name1`}
              >
                {e.name.split('\n')[0]}
              </span>
            </div>
          ))}
        </div>
        <div>
          <div className={clsx('flex flex-row-reverse flex-nowrap', 'gsap:line')}>
            {[...n, n[0]].map((e, t) => (
              <div
                key={t}
                className={clsx('ml-title whitespace-nowrap preview w-full flex-none')}
                style={{ color: e.fg }}
                data-current={t + 1}
              >
                <span
                  className={clsx('inline-block', 'gsap:name', 'gsap:title/source')}
                  data-flip-id={`${e.slug}:name2`}
                >
                  {e.name.split('\n')[1]}
                </span>
              </div>
            ))}
          </div>
          <div className={clsx('flex', 'gsap:line')}>
            {[...n, n[0]].map((e, t) => (
              <div
                key={t}
                className={clsx('ml-body leading-tight w-full flex-none', 'max-lg:mt-2')}
                data-current={t + 1}
              >
                <span
                  className={clsx('inline-flex flex-col', 'lg:flex-row', 'gsap:title/source')}
                  data-flip-id={`${e.slug}:body`}
                >
                  <span>{e.location}</span> <span className="max-lg:hidden"> - </span>{' '}
                  <span>{e.caption}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  },
);

/* ===== P: 背景色混合（源 L521-555） ===== */
const BackgroundBlender = forwardRef<BackgroundHandle, ItemsProps>(
  function BackgroundBlender(e, t) {
    const { items: n } = e;
    const s = useRef<HTMLDivElement>(null);
    function r() {
      return gsap.utils.toArray<HTMLMetaElement>('meta[name="theme-color"]')[0];
    }
    useImperativeHandle(
      t,
      () => ({
        blend: (e: number, t: number) => {
          gsap.fromTo(
            s.current,
            { backgroundColor: n[absoluteModulo(e, n.length)].bg },
            {
              backgroundColor: n[absoluteModulo(t, n.length)].bg,
              duration: 0.4,
              ease: 'none',
              onUpdate() {
                const e = r();
                e?.setAttribute('content', String(gsap.getProperty(s.current, 'backgroundColor')));
              },
            },
          );
        },
        set: (e: number) => {
          gsap.set(s.current, { backgroundColor: n[absoluteModulo(e, n.length)].bg });
          const t = r();
          t?.setAttribute('content', n[absoluteModulo(e, n.length)].bg);
        },
      }),
      [n, s],
    );
    return useMemo(
      () => <div ref={s} className="absolute inset-0" style={{ backgroundColor: n[0].bg }} />,
      [n],
    );
  },
);

/* ===== L: Slide（源 L573-770） ===== */
const Slide = forwardRef<SlideHandle, SlideProps>(function Slide(e, t) {
  const {
    poster: n,
    index: s,
    current: r,
    onPageTransitionStart: i,
    onPageTransitionEnd: o,
    ...g
  } = e;
  const f = useRef<HTMLAnchorElement>(null);
  useImperativeHandle(
    t,
    () => ({
      setTrack: () => {
        const e = gsap.utils.toArray<Element>('.gsap\\:mask', f.current);
        gsap.set(e, { drawSVG: 1 });
      },
      drawTrack: (e: number) => {
        const t = gsap.utils.toArray<Element>('.gsap\\:mask', f.current);
        gsap.killTweensOf(t);
        gsap.to(t, { drawSVG: 1 === e ? '100%' : '-100%', duration: 2.6, ease: 'power4.out' });
      },
      unrollTrack: () => {
        const e = gsap.utils.toArray<Element>('.gsap\\:mask', f.current);
        gsap.killTweensOf(e);
        gsap.to(e, { drawSVG: 0, duration: 0.6, ease: 'power4.out' });
      },
      getWidth: () => f.current?.offsetWidth,
      moveAlongPath: (e: number) => {
        const desktop = window.innerWidth >= 1024;
        const distance = Math.abs(e) / f.current!.offsetWidth;
        // Keep three complete stamps in the brand column, with a gentler arc for neighbours.
        gsap.set(f.current, {
          x: (desktop ? -0.45 : -0.18) * e,
          y: (desktop ? 0.22 : 0.16) * e,
          scale: 1 - Math.min(distance, 1) * (desktop ? 0.22 : 0.42),
          autoAlpha: 1 - gsap.utils.clamp(0, 1, (distance - 1.05) / 0.6),
        });
      },
      parallax: () => {},
    }),
    [f],
  );
  const { createPageTransition: m } = usePageTransitionSafe();
  return (
    <Link
      ref={f}
      scroll={false}
      href={`/systems/${n.slug}`}
      data-current={s}
      title={n.name.replace('\n', ' ')}
      onClick={(e) => {
        // Lock the selected brand before the desktop delay, not only when
        // playback starts: wheel/key input must not remount the Flip destination.
        i?.();
        gsap.matchMedia().add(
          {
            isDesktop: '(min-width: 1024px)',
            isMobile: '(max-width: 1023px)',
          },
          (t) => {
            const a = t.conditions?.isDesktop;
            const l = gsap.timeline({
              paused: true,
              delay: a ? 0.4 : 0,
              onComplete: o,
            });
            gsap.set(document.body, { overflow: 'clip' });
            gsap.set(e.currentTarget, { pointerEvents: 'none' });
            const c = Number(e.currentTarget.dataset.current);
            l.add(() => {
              const e = gsap.utils.toArray<HTMLMetaElement>('meta[name="theme-color"]')[0];
              e?.setAttribute('content', n.bg);
              // The source track and destination already split their own titles on mount.
              const t = Flip.getState(
                `[data-current="${c}"] .gsap\\:poster\\/source, .gsap\\:poster\\/destination`,
              );
              const a = Flip.getState(
                `[data-current="${c}"] .gsap\\:title\\/source, .gsap\\:title\\/destination`,
              );
              const r = Flip.getState(
                `[data-current="${c}"] .gsap\\:frame\\/source, .gsap\\:frame\\/destination`,
              );
              const i = Flip.getState(
                `[data-current="${c}"] .gsap\\:stamp\\/source, .gsap\\:stamp\\/destination`,
              );
              const o = Flip.getState(
                `[data-current="${c}"] .gsap\\:shadow\\/source, .gsap\\:shadow\\/destination`,
              );
              gsap.utils
                .toArray<Element>(
                  `[data-current="${c}"] .gsap\\:poster\\/source, \n           [data-current="${c}"] .gsap\\:title\\/source,\n           [data-current="${c}"] .gsap\\:frame\\/source,\n           [data-current="${c}"] .gsap\\:stamp\\/source,\n           [data-current="${c}"] .gsap\\:shadow\\/source`,
                )
                .forEach((e) => e.classList.add('active'));
              gsap.utils
                .toArray<Element>(
                  '.gsap\\:poster\\/destination, \n           .gsap\\:title\\/destination, \n           .gsap\\:frame\\/destination,\n           .gsap\\:stamp\\/destination,\n           .gsap\\:shadow\\/destination',
                )
                .forEach((e) => e.classList.add('active'));
              l.to('.gsap\\:track', { autoAlpha: 0, duration: 0.76 }, 'start');
              l.to('.reference-home-intro', { autoAlpha: 0, duration: 0.32 }, 'start');
              l.to(
                '.gsap\\:cover',
                {
                  y: function (e) {
                    return e === c
                      ? 0
                      : e <= Math.abs(s)
                        ? -1 * window.innerHeight
                        : window.innerHeight;
                  },
                  duration: 1.86,
                  ease: 'expo.inOut',
                },
                'start',
              );
              l.add(
                Flip.from(t, {
                  absolute: true,
                  scale: false,
                  duration: 2.02,
                  stagger: 0.064,
                  toggleClass: 'flipping',
                  ease: 'expo.inOut',
                }),
                'start',
              );
              l.add(
                Flip.from(a, {
                  scale: true,
                  fade: true,
                  duration: 2.164,
                  stagger: 0.032,
                  toggleClass: 'flipping',
                  ease: 'expo.inOut',
                }),
                'start',
              );
              l.add(
                Flip.from(r, {
                  scale: true,
                  simple: false,
                  duration: 2,
                  toggleClass: 'flipping',
                  ease: 'expo.inOut',
                }),
                'start',
              );
              l.add(
                Flip.from(i, {
                  scale: true,
                  duration: 2,
                  toggleClass: 'flipping',
                  ease: 'expo.inOut',
                }),
                'start',
              );
              l.add(
                Flip.from(o, {
                  scale: true,
                  duration: 2.064,
                  toggleClass: 'flipping',
                  ease: 'expo.inOut',
                }),
                'start',
              );
              l.to(
                '[data-current="' + c + '"] .gsap\\:shadow\\/source',
                { y: -window.innerHeight * 0.42, duration: 2.064, ease: 'expo.inOut' },
                'start',
              );
              l.to(
                '[data-current="' + (c + 2) + '"] .gsap\\:mask',
                { drawSVG: '0%', duration: 0.56, ease: 'power4.in' },
                'start',
              );
              l.to(
                {
                  color: document
                    .querySelector('meta[name="theme-color"]')
                    ?.getAttribute('content'),
                },
                {
                  color: n.bg,
                  duration: 0.4,
                  ease: 'none',
                  onUpdate() {
                    document
                      .querySelector('meta[name="theme-color"]')
                      ?.setAttribute('content', this.targets()[0].color);
                  },
                },
                'start+=1',
              );
            }, 'start');
            l.to(
              '.reference-home-flip .gsap\\:stamp\\/destination g',
              {
                y: (index) => (index % 2 === 0 ? -1 : 1) * 180,
                autoAlpha: 0,
                duration: 1.86,
                ease: 'expo.inOut',
              },
              'start',
            );
            // This endpoint exists before play; dynamically added Flip children must
            // finish before scrolling resumes or the router can replace this layer.
            l.set(document.body, { overflow: 'auto' }, 'start+=2.26');
            m(l);
          },
        );
      }}
      className={clsx(
        { 'pointer-events-none': !r },
        'block relative z-1 flex-none w-2/3',
        'lg:p-28 lg:w-1/3',
        'xl:p-[14vh]',
        'gsap:slide',
      )}
      {...g}
    >
      <PosterCard poster={n} priority={s < 4} />
      <TrackPathLazy
        index={s}
        className={clsx('absolute -z-1 left-1/2 top-4/5 w-full', 'gsap:track')}
        style={{ stroke: n.path }}
      />
    </Link>
  );
});

// 延迟绑定 PageTransition context（避免循环依赖告警）
import { usePageTransition } from '@/components/atlas/PageTransition';
function usePageTransitionSafe() {
  return usePageTransition();
}

/* ===== E: Deck 控制器（源 L771-952） ===== */
function Deck(e: ItemsProps) {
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
  const { width: C } = useViewportSize();
  const { setCursor: M } = useCursor();
  const E = useMemo(() => {
    const e = t.findIndex(({ slug: t }) => '/systems/' + t === F);
    return -1 === e ? 0 : e;
  }, [F, t]);

  function Q(e: MouseEvent | TouchEvent) {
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
    if (o) return null;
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
    x.current = h.current[0]!.getWidth()!;
  }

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
  useEffect(W, []);

  useEffect(() => {
    if (!F || (M({ indications: ['Drag'] }), -1 === E)) return;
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

const FlipHeroLazy = dynamic(() => import('@/components/atlas/FlipHero').then((e) => e.FlipHero), {
  ssr: false,
});

/* ===== _: theme-color（源 L953-962） ===== */
function ThemeColor({ content: t }: { content: string }) {
  useEffect(() => {
    const e = gsap.utils.toArray<HTMLMetaElement>('meta[name="theme-color"]')[0];
    if (e) e?.setAttribute('content', t);
    else {
      const e = document.createElement('meta');
      e?.setAttribute('name', 'theme-color');
      e?.setAttribute('content', t);
      document.head.appendChild(e);
    }
    // Later changes are owned by the background tween, not this initial value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

/* ===== G: 页面组合（源 L963-970） ===== */
export default function HomePage({ posterItems: t }: PosterItemsProps) {
  useEffect(() => {
    if (!t.length) window.dispatchEvent(new Event('menu-enter'));
  }, [t.length]);
  if (!t.length)
    return (
      <main id="page-content" className="reference-empty">
        <h1>暂无已发布的品牌规范</h1>
        <p>发布规范后，这里将展示品牌设计图谱。</p>
      </main>
    );
  return (
    <Fragment>
      <Deck items={t} />
      <EntryHero poster={t?.[0]} />
      <LeavePoster inIndex poster={t[0]} />
      <LeaveDiscover poster={t[0]} />
    </Fragment>
  );
}
