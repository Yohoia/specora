'use client';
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
import Image from 'next/image';
import Link from '@/reference/components/TransitionLink';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Flip } from 'gsap/Flip';
import SplitText from 'gsap/SplitText';
import clsx from 'clsx';
import normalizeWheel from 'normalize-wheel';
import { useGsapTicker, useEvent, useViewportSize } from '@/reference/lib/hooks';
import { t7, wQ, m0 } from '@/reference/lib/utils';
import { usePreviousPath } from '@/reference/lib/store';
import { useCursor } from '@/reference/components/CursorProvider';
import { SEOHead } from '@/reference/components/SEOHead';
import { FlipIndex } from '@/reference/components/FlipIndex';
import { Shadow } from '@/reference/components/Shadow';
import { Stamp } from '@/reference/components/Stamp';
import { Frame } from '@/reference/components/Frame';
import { PosterCard } from '@/reference/components/PosterCard';
import { HeroMountains } from '@/reference/components/HeroMountains';
import HomeBrandIntro from '@/reference/components/HomeBrandIntro';
const TrackPathLazy = dynamic(
  () => import('@/reference/components/TrackPath').then((e) => e.TrackPath),
  { ssr: false },
);

gsap.registerPlugin(Flip, SplitText, useGSAP);

const LeaveAbout = dynamic(
  () => import('@/reference/components/LeaveAbout').then((e) => e.LeaveAbout),
  { ssr: false },
);
const LeavePoster = dynamic(
  () => import('@/reference/components/LeavePoster').then((e) => e.LeavePoster),
  { ssr: false },
);
const LeaveDiscover = dynamic(
  () => import('@/reference/components/LeaveDiscover').then((e) => e.LeaveDiscover),
  { ssr: false },
);

/* ===== b: 入场 Hero（源 L183-420） ===== */
function EntryHero({ poster: t }) {
  const n = useRef(null);
  const s = useRef(null);
  const { previousPath: r } = usePreviousPath();
  const { setCursor: i } = useCursor();
  const [g, b] = useState(!!r);

  if (g) return null;
  return (
    <aside ref={n} id="home-enter">
      <Shadow
        fill="none"
        className={clsx('fixed z-1 top-4 left-8 w-[110%]', 'gsap:shadow/source')}
        data-flip-id={`${t.slug}:shadow`}
      />
      <div
        className={clsx(
          'fixed top-0 left-0 right-0 z-5',
          'h-lvh',
          'lg:aspect-square lg:h-auto',
          'gsap:poster/source',
        )}
        style={{ backgroundColor: t.bg }}
        data-flip-id={`${t.slug}:poster`}
      >
        <Image
          priority
          fill
          src={t.image}
          alt={t.name}
          className={clsx('object-cover z-1', 'gsap:img')}
          onLoad={function onImageLoad() {
            if (r) return;
            const e = gsap.timeline({ delay: 1 });
            gsap.context(() => {
              const e = gsap.timeline();
              gsap.to('.gsap\\:backdrop', {
                delay: 0.18,
                autoAlpha: 0.3,
                duration: 1.46,
                ease: 'none',
              });
              gsap.from('.gsap\\:img', { scale: 1.18, duration: 10, ease: 'expo' });
              const t = new SplitText('.gsap\\:description', {
                type: 'lines',
                linesClass: 'overflow-hidden',
              }).lines.map((e) => new SplitText(e, { type: 'lines' }).lines);
              e.set('.gsap\\:description', { autoAlpha: 1 });
              e.from(
                t,
                {
                  willChange: 'transform',
                  yPercent: 100,
                  ease: 'expo.out',
                  duration: 2,
                  stagger: 0.089,
                },
                2.6,
              );
            }, n);
            gsap.context(() => {
              gsap.matchMedia().add(
                {
                  isDesktop: '(min-width: 1024px)',
                  isMobile: '(max-width: 1023px)',
                },
                (t) => {
                  const a = t.conditions?.isDesktop;
                  e.set(s.current, { autoAlpha: 1, scale: a ? 0.72 : 0.96 });
                  new SplitText('.gsap\\:footer', { type: 'chars' });
                  const r = gsap.utils.toArray('.gsap\\:name', s.current);
                  e.from(
                    '.gsap\\:moutains path',
                    { yPercent: 100, ease: 'expo.out', duration: 1, stagger: 0.089 },
                    0,
                  );
                  e.to(
                    '.gsap\\:moutains',
                    {
                      scale: 0.8,
                      yPercent: () => -r?.[0]?.offsetHeight - (a ? 125 : 250),
                      ease: 'expo.out',
                      duration: 1.89,
                    },
                    'start-=0.42',
                  );
                  r.forEach((t, n) => {
                    const a = new SplitText(t, { type: 'chars', charsClass: 'gsap:chars' });
                    e.from(
                      a.chars,
                      {
                        'will-change': 'transform',
                        ease: 'expo.out',
                        duration: 1.6,
                        yPercent: 100,
                        stagger: { amount: 0.076, from: 'center' },
                      },
                      `start-=${0.42 - 0.16 * (n + 1)}`,
                    );
                  });
                  e.from(
                    '.gsap\\:text',
                    { yPercent: 100, ease: 'expo.out', duration: 1.4, stagger: 0.08 },
                    'start+=0.24',
                  );
                },
              );
            }, s);
            e.add(() => {
              gsap.context(() => {
                gsap.to('.gsap\\:moutains, .gsap\\:text, .gsap\\:chars, .gsap\\:description', {
                  autoAlpha: 0,
                  duration: 0.68,
                });
                gsap.to('.gsap\\:backdrop', { autoAlpha: 0, duration: 1.86, ease: 'expo.inOut' });
              }, n.current);
              (function stampFlip() {
                if (r) return;
                const e = gsap.timeline({ delay: 0.28 });
                e.set('.gsap\\:stamp\\/destination g', {
                  y: (e) => (e % 2 == 0 ? -1 : 1) * 180,
                  autoAlpha: 1,
                });
                e.set("[data-current='1'].gsap\\:slide", { autoAlpha: 0 });
                e.add(() => {
                  const t = Flip.getState(
                    gsap.utils.toArray(
                      '.gsap\\:poster\\/source, .gsap\\:poster\\/destination',
                      n.current,
                    ),
                  );
                  const a = Flip.getState(
                    gsap.utils.toArray(
                      '.gsap\\:frame\\/source, .gsap\\:frame\\/destination',
                      n.current,
                    ),
                  );
                  const s = Flip.getState(
                    gsap.utils.toArray(
                      '.gsap\\:stamp\\/source, .gsap\\:stamp\\/destination',
                      n.current,
                    ),
                  );
                  const r = Flip.getState(
                    gsap.utils.toArray(
                      '.gsap\\:shadow\\/source, .gsap\\:shadow\\/destination',
                      n.current,
                    ),
                  );
                  gsap.utils
                    .toArray(
                      '.gsap\\:poster\\/source, \n           .gsap\\:title\\/source,\n           .gsap\\:frame\\/source,\n           .gsap\\:stamp\\/source,\n           .gsap\\:shadow\\/source',
                      n.current,
                    )
                    .forEach((e) => e.classList.add('active'));
                  gsap.utils
                    .toArray(
                      '.gsap\\:poster\\/destination, \n           .gsap\\:title\\/destination, \n           .gsap\\:frame\\/destination,\n           .gsap\\:stamp\\/destination,\n           .gsap\\:shadow\\/destination',
                      n.current,
                    )
                    .forEach((e) => e.classList.add('active'));
                  const entranceLayers = [
                    Flip.from(t, {
                      absolute: true,
                      scale: false,
                      duration: 2.02,
                      stagger: 0.064,
                      toggleClass: 'flipping',
                      ease: 'expo.inOut',
                    }),
                    Flip.from(a, {
                      scale: true,
                      simple: false,
                      duration: 2,
                      toggleClass: 'flipping',
                      ease: 'expo.inOut',
                    }),
                    Flip.from(s, {
                      scale: true,
                      duration: 2,
                      toggleClass: 'flipping',
                      ease: 'expo.inOut',
                    }),
                    Flip.from(r, {
                      scale: true,
                      duration: 2.064,
                      toggleClass: 'flipping',
                      ease: 'expo.inOut',
                    }),
                  ];
                  entranceLayers.forEach((layer) => e.add(layer, 'start'));
                  // Hand over only after every Flip layer has restored its final geometry.
                  e.call(
                    () => {
                      gsap.set("[data-current='1'].gsap\\:slide", { autoAlpha: 1 });
                      b(true);
                      i({ indications: ['Drag'] });
                      window.dispatchEvent(new Event('menu-enter'));
                    },
                    null,
                    `start+=${Math.max(...entranceLayers.map((layer) => layer.totalDuration())) + 0.001}`,
                  );
                }, 'start');
                e.from(
                  [
                    "[data-current='0'].gsap\\:slide .gsap\\:cover",
                    "[data-current='2'].gsap\\:slide .gsap\\:cover",
                  ],
                  {
                    y: (e) => (e % 2 == 0 ? -1 : 1) * window.innerHeight,
                    duration: 2,
                    stagger: 0.064,
                    ease: 'expo.inOut',
                  },
                  'start+=0.08',
                );
                e.to(
                  "[data-current='0'] .gsap\\:mask",
                  { drawSVG: '100%', duration: 4, ease: 'expo.inOut' },
                  'start+=0.08',
                );
                e.play();
              })();
            }, '+=1.48');
          }}
        />
      </div>
      <Frame
        className={clsx(
          'fixed inset-0 z-1 object-cover',
          'max-lg:-top-[10vh] max-lg:w-[160vw] max-lg:-left-[30vw]',
          'lg:scale-[1.2]',
          'gsap:frame/source',
        )}
        data-flip-id={`${t.slug}:frame`}
      />
      <Stamp
        className={clsx(
          'fixed -inset-0 z-5',
          'overflow-hidden',
          'gsap:stamp/source',
          'gsap:hidden',
          { 'text-[#5D8BBA]': '#5D8BBA' === t.bg },
        )}
        data-flip-id={`${t.slug}:stamp`}
      />
      <FlipIndex poster={t} />
      <div
        ref={s}
        className={clsx(
          'absolute top-0 left-0 right-0 bottom-0 z-10',
          'flex flex-col justify-center items-center',
          'md:pb-40',
          'text-dust',
          'gsap:hidden',
        )}
      >
        <HeroMountains
          width="223"
          height="74"
          className={clsx('absolute', 'max-lg:h-12', 'gsap:moutains')}
        />
        <div className="relative">
          <div className="absolute left-0 right-0 -top-16 flex justify-between overflow-hidden">
            <div
              className={clsx('font-neue-montreal font-bold text-md lg:text-[2rem]', 'gsap:text')}
            >
              Yohoia
            </div>
            <div
              className={clsx('font-neue-montreal font-bold text-md lg:text-[2rem]', 'gsap:text')}
            >
              {new Date().getFullYear()}
            </div>
          </div>
          <h1 className="font-cenzo-flare text-[20vw] lg:text-[14vw] font-black uppercase leading-[0.8] tracking-wider text-center">
            <div className="gsap:name overflow-hidden">DESIGN</div>
            <div className="gsap:name overflow-hidden">SPECORA</div>
          </h1>
          <div className="absolute left-0 right-0 -bottom-16 flex justify-between overflow-hidden">
            <div
              className={clsx(
                'font-neue-montreal font-bold text-md lg:text-[2rem]',
                'grid grid-cols-12 gap-8 lg:gap-20 w-full',
              )}
            >
              <div
                className={clsx(
                  'flex justify-between w-full col-span-2',
                  'gsap:footer',
                  'gsap:text',
                )}
              >
                BY
              </div>
              <div
                className={clsx(
                  'flex justify-between w-full col-span-10',
                  'gsap:footer',
                  'gsap:text',
                )}
              >
                SPECORA
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        className={clsx(
          'absolute bottom-24 left-0 right-0 z-10 text-center ml-body max-w-2xl mx-auto',
          'max-md:px-8',
          'gsap:hidden gsap:description',
        )}
      >
        探索品牌的色彩、字体与组件。阅读设计规范，找到下一个项目的起点。
      </div>
      <div className={clsx('absolute inset-0 z-5 bg-black mix-blend-multiply', 'gsap:backdrop')} />
    </aside>
  );
}

/* ===== T: 标题横幅（源 L437-520） ===== */
const TitleTrack = forwardRef(function TitleTrack(e, t) {
  let { items: n, exiting = false } = e;
  const s = useRef(null);
  const r = useRef(0);
  const i = useRef(0);
  const { width: o } = useViewportSize();
  useImperativeHandle(
    t,
    () => ({
      next: (e) => {
        r.current = window.innerWidth * e;
      },
      set: (e) => {
        r.current = window.innerWidth * e;
        i.current = r.current;
      },
      reset: () => {
        r.current = -1 * window.innerWidth * n.length - 1;
        i.current = r.current;
      },
    }),
    [],
  );
  useGSAP(
    () => {
      new SplitText('.gsap\\:name', { type: 'chars' });
    },
    { scope: s, revertOnUpdate: true },
  );
  useGsapTicker((e, t) => {
    if (exiting) return;
    i.current = t7(i.current, r.current, 0.06 * t * (o > 1024 ? 0.072 : 0.1));
    gsap.context(() => {
      const e = gsap.utils.unitize((e) => Math.round(e % (window.innerWidth * n.length + 2)));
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
                <span>{e.caption ?? m0(e.coordinates)}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

/* ===== P: 背景色混合（源 L521-555） ===== */
const BackgroundBlender = forwardRef(function BackgroundBlender(e, t) {
  let { items: n } = e;
  const s = useRef(null);
  function r() {
    return gsap.utils.toArray('meta[name="theme-color"]')[0];
  }
  useImperativeHandle(
    t,
    () => ({
      blend: (e, t) => {
        gsap.fromTo(
          s.current,
          { backgroundColor: n[wQ(e, n.length)].bg },
          {
            backgroundColor: n[wQ(t, n.length)].bg,
            duration: 0.4,
            ease: 'none',
            onUpdate() {
              const e = r();
              e?.setAttribute('content', gsap.getProperty(s.current, 'backgroundColor'));
            },
          },
        );
      },
      set: (e) => {
        gsap.set(s.current, { backgroundColor: n[wQ(e, n.length)].bg });
        const t = r();
        t?.setAttribute('content', n[wQ(e, n.length)].bg);
      },
    }),
    [s],
  );
  return useMemo(
    () => <div ref={s} className="absolute inset-0" style={{ backgroundColor: n[0].bg }} />,
    [],
  );
});

/* ===== L: Slide（源 L573-770） ===== */
const Slide = forwardRef(function Slide(e, t) {
  let {
    poster: n,
    index: s,
    current: r,
    onPageTransitionStart: i,
    onPageTransitionEnd: o,
    ...g
  } = e;
  const f = useRef(null);
  useImperativeHandle(
    t,
    () => ({
      setTrack: () => {
        const e = gsap.utils.toArray('.gsap\\:mask', f.current);
        gsap.set(e, { drawSVG: 1 });
      },
      drawTrack: (e) => {
        const t = gsap.utils.toArray('.gsap\\:mask', f.current);
        gsap.killTweensOf(t);
        gsap.to(t, { drawSVG: 1 === e ? '100%' : '-100%', duration: 2.6, ease: 'power4.out' });
      },
      unrollTrack: () => {
        const e = gsap.utils.toArray('.gsap\\:mask', f.current);
        gsap.killTweensOf(e);
        gsap.to(e, { drawSVG: 0, duration: 0.6, ease: 'power4.out' });
      },
      getWidth: () => f.current?.offsetWidth,
      moveAlongPath: (e) => {
        const desktop = window.innerWidth >= 1024;
        const distance = Math.abs(e) / f.current.offsetWidth;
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
              const e = gsap.utils.toArray('meta[name="theme-color"]')[0];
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
                .toArray(
                  `[data-current="${c}"] .gsap\\:poster\\/source, \n           [data-current="${c}"] .gsap\\:title\\/source,\n           [data-current="${c}"] .gsap\\:frame\\/source,\n           [data-current="${c}"] .gsap\\:stamp\\/source,\n           [data-current="${c}"] .gsap\\:shadow\\/source`,
                )
                .forEach((e) => e.classList.add('active'));
              gsap.utils
                .toArray(
                  '.gsap\\:poster\\/destination, \n           .gsap\\:title\\/destination, \n           .gsap\\:frame\\/destination,\n           .gsap\\:stamp\\/destination,\n           .gsap\\:shadow\\/destination',
                )
                .forEach((e) => e.classList.add('active'));
              l.to('.gsap\\:track', { autoAlpha: 0, duration: 0.76 }, 'start');
              l.to('.reference-home-intro', { autoAlpha: 0, duration: 0.32 }, 'start');
              l.to(
                '.gsap\\:cover',
                {
                  y: function (e) {
                    for (var t = arguments.length, n = Array(t > 1 ? t - 1 : 0), a = 1; a < t; a++)
                      n[a - 1] = arguments[a];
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
import { usePageTransition } from '@/reference/components/PageTransition';
function usePageTransitionSafe() {
  return usePageTransition();
}

/* ===== E: Deck 控制器（源 L771-952） ===== */
function Deck(e) {
  let { items: t } = e;
  const [n, s] = useState(0);
  const [r, i] = useState(false);
  const [o, p] = useState(false);
  const d = useRef(null);
  const g = useRef(null);
  const f = useRef(null);
  const m = useRef(null);
  const h = useRef([]);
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
  }, [F]);

  function Q(e) {
    O.current = true;
    d.current.style.cursor = 'grabbing';
    b.current = j.current;
    const t = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const n = 'touches' in e ? e.touches[0].clientY : e.clientY;
    S.current = Math.sqrt(Math.pow(t, 2) + Math.pow(n, 2));
  }

  function H(e) {
    d.current.style.cursor = 'grab';
    O.current = false;
    const t = 'changedTouches' in e ? e.changedTouches[0].clientX : e.clientX;
    const a = 'changedTouches' in e ? e.changedTouches[0].clientY : e.clientY;
    const s = 'mouse' === e.type ? 0.01 : 0.04;
    (function advance(e) {
      const t = D(e);
      if (G(e, 1)) V(t);
      else {
        R.current = x.current * n;
        return;
      }
      g.current.style.pointerEvents = 'auto';
    })(-1 * (S.current - Math.sqrt(Math.pow(t, 2) + Math.pow(a, 2))) * s);
  }

  function I(e) {
    if (!O.current) return;
    const t = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const n = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const a = -1 * (S.current - Math.sqrt(Math.pow(t, 2) + Math.pow(n, 2)));
    // Q1: console.log 照抄

    Math.abs(a) > 1 && (g.current.style.pointerEvents = 'none');
    const s = 'mouse' === e.type ? 0.4 : 0.62;
    R.current = b.current + a * s;
  }

  function D(e) {
    return Math.sign(e);
  }

  function G(e) {
    const t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : 1.4;
    return Math.abs(e) >= t;
  }

  function V(e) {
    if (o) return null;
    r || (M({ indications: [] }), i(true));
    let a = n;
    let l = n + e;
    if (1 === l) {
      const e = -1 * t.length;
      f.current.reset();
      m.current.blend(n, e);
      const s = -1 * x.current * t.length - 1;
      R.current = s;
      j.current = s;
      a = e;
      l = e + 1;
    }
    if ((f.current.next(l), m.current.blend(a, l), -1 === e)) {
      const e = 0 === wQ(l, t.length);
      const n = 1 === wQ(l, t.length);
      h.current[wQ(a, t.length)].unrollTrack();
      h.current[wQ(l, t.length)].drawTrack(1);
      e && h.current[t.length].drawTrack(1);
      n && h.current[t.length].unrollTrack();
    } else {
      const e = 0 === wQ(a, t.length);
      const n = 1 === wQ(a, t.length);
      h.current[wQ(a, t.length)].unrollTrack();
      h.current[wQ(l, t.length)].drawTrack(-1);
      e && h.current[t.length].unrollTrack();
      n && h.current[t.length].drawTrack(1);
    }
    const c = x.current * l;
    R.current = c;
    s(l);
  }

  function W() {
    x.current = h.current[0].getWidth();
  }

  useEvent(
    'wheel',
    function onWheel(e) {
      const t = normalizeWheel(e);

      (function advance(e) {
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
  useEvent('mousemove', I, d);
  useEvent('mouseup', H, d);
  useEvent('touchstart', Q, d);
  useEvent('touchmove', I, d);
  useEvent('touchend', H, d);
  useEvent('resize', W);
  useEffect(W, []);

  useEffect(() => {
    if (!F || (M({ indications: ['Drag'] }), -1 === E)) return;
    const e = -1 * E;
    m.current.set(e);
    f.current.set(e);
    gsap.from(
      [
        `[data-current='${E}'].gsap\\:slide .gsap\\:cover`,
        `[data-current='${E + 2}'].gsap\\:slide .gsap\\:cover`,
      ],
      {
        y: (e) => (e % 2 == 0 ? -1 * window.innerHeight : window.innerHeight),
        duration: 0.84,
        ease: 'power4.out',
        onComplete: () => {
          h.current[wQ(n, t.length)].unrollTrack();
          h.current[wQ(e, t.length)].drawTrack(1);
        },
      },
    );
    const a = x.current * e;
    j.current = a;
    R.current = a;
    s(e);
  }, []);

  useGsapTicker((e, n) => {
    if (!g.current || o) return;

    j.current = t7(j.current, R.current, 0.06 * n * (C > 1024 ? 0.08 : 0.1));
    const a = gsap.utils.unitize((e) => Math.round(e % (x.current * t.length)).toFixed(2));
    gsap.set(g.current, { x: j.current, modifiers: { x: a } });
    h.current.forEach((e, t) => {
      const n = Number(gsap.getProperty(g.current, 'x')) + x.current * (t - 1);
      e.moveAlongPath(n);
    });
  });

  return (
    <Fragment>
      <SEOHead
        title="Francobolli per la Lessinia"
        description={
          "\"Francobolli per la Lessinia\" di Andrea Rubele trasforma i paesaggi del Parco Regionale della Lessinia in illustrazioni ispirate ai poster ENIT anni '40-'50, celebrando l'amore per la montagna e la valorizzazione del territorio."
        }
        image="images/share.jpg"
      />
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
            {[t[t.length - 1], ...t, t[0], t[1]].map((e, s) => (
              <Slide
                key={s}
                index={s}
                poster={e}
                current={wQ(n, t.length) + 1 === s || t.length === s - 1}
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
        <FlipHeroLazy className="reference-home-flip" poster={t[wQ(n, t.length)]} />
      </section>
    </Fragment>
  );
}

const FlipHeroLazy = dynamic(
  () => import('@/reference/components/FlipHero').then((e) => e.FlipHero),
  { ssr: false },
);

/* ===== _: theme-color（源 L953-962） ===== */
function ThemeColor({ content: t }) {
  useEffect(() => {
    const e = gsap.utils.toArray('meta[name="theme-color"]')[0];
    if (e) e?.setAttribute('content', t);
    else {
      const e = document.createElement('meta');
      e?.setAttribute('name', 'theme-color');
      e?.setAttribute('content', t);
      document.head.appendChild(e);
    }
  }, []);
  return null;
}

/* ===== G: 页面组合（源 L963-970） ===== */
export default function HomePage({ posterItems: t }) {
  return (
    <Fragment>
      <Deck items={t} />
      <EntryHero poster={t?.[0]} />
      <LeaveAbout poster={t[0]} />
      <LeavePoster inIndex poster={t[0]} />
      <LeaveDiscover poster={t[0]} />
    </Fragment>
  );
}
