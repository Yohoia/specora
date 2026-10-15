'use client';
import type { PosterProps } from '@/lib/atlas/types';
// 源行号: mirror/_pretty/939.e2303007c0226f1c.js:4-282 (module 939)
// 站内导航离开海报页的全屏转场（stamp 齿孔路径绘制 + Flip 五层对拍）
import { useRef } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitText from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import clsx from 'clsx';
import { useLenis } from 'lenis/react';
import { usePageTransition } from './PageTransition';
import { usePreviousPath } from '@/lib/atlas/store';
import { PathShape, pathSteps } from '@/components/atlas/shared/PathShape';
import { PosterCard } from '@/components/atlas/shared/PosterCard';
import { useAtlasItems } from '@/components/atlas/shell/AtlasProvider';

const FlipIndex = dynamic(
  () => import('@/components/atlas/shared/FlipIndex').then((a) => a.FlipIndex),
  {
    ssr: false,
  },
);
const FlipHero = dynamic(
  () => import('@/components/atlas/shared/FlipHero').then((a) => a.FlipHero),
  {
    ssr: false,
  },
);

gsap.registerPlugin(Flip, useGSAP, ScrollTrigger, SplitText);

export function LeavePoster(a: PosterProps & { inIndex?: boolean }) {
  const posterItems = useAtlasItems();
  const { poster: e, inIndex: i = false } = a;
  const t = useRef<HTMLElement>(null);
  const n = useLenis();
  const { nextPath: q, isPopStateAction: S } = usePreviousPath();
  const { createPageTransition: x } = usePageTransition();
  const D = posterItems.find((a) => q === '/systems/' + a.slug) || e;
  const j = !i && '/' === q;

  useGSAP(
    () => {
      (S || j) &&
        gsap.matchMedia().add(
          {
            isDesktop: '(min-width: 1024px)',
            isMobile: '(max-width: 1023px)',
          },
          (a) => {
            const o = a.conditions?.isDesktop;
            const r = gsap.timeline({ paused: true });
            r.add(() => {
              n?.stop();
            });
            r.set(t.current, { autoAlpha: 1 });
            r.from(
              '.gsap\\:mountain',
              { yPercent: 100, duration: 1, ease: 'power4.out' },
              'start+=0.76',
            );
            r.add(
              (function inner() {
                const a = gsap.timeline();
                const e = document.getElementById('page-content');
                const i = document.querySelector('meta[name="theme-color"]');
                return (
                  a
                    .set('.gsap\\:path', { attr: { d: pathSteps.step1.unfilled } })
                    .to(
                      '.gsap\\:path',
                      {
                        duration: 0.8,
                        ease: 'power4.in',
                        attr: { d: pathSteps.step1.inBetween.curve1 },
                      },
                      'same',
                    )
                    .to('.gsap\\:path', {
                      duration: 0.3,
                      ease: 'power1',
                      attr: { d: pathSteps.step1.filled },
                    })
                    .to('.gsap\\:backdrop', { duration: 0.8, autoAlpha: 1 }, 'same+=0.4')
                    .to(e, { y: -280, duration: 0.8, ease: 'power4.in' }, 'same+=0.4')
                    .set('.gsap\\:path', { attr: { d: pathSteps.step2.filled } })
                    .set('.gsap\\:view', { backgroundColor: D.bg })
                    .to('.gsap\\:path', {
                      duration: 0.2,
                      ease: 'sine.in',
                      attr: { d: pathSteps.step2.inBetween.curve1 },
                    })
                    .to('.gsap\\:path', {
                      duration: 1,
                      ease: 'power4',
                      attr: { d: pathSteps.step2.unfilled },
                    })
                    .to(
                      { color: i?.getAttribute('content') },
                      {
                        color: D.bg,
                        duration: 0.4,
                        ease: 'none',
                        onUpdate() {
                          i?.setAttribute('content', this.targets()[0].color);
                        },
                      },
                      'same+=0.68',
                    ),
                  a
                );
              })(),
              'start',
            );
            r.add(() => {
              gsap.utils.toArray<HTMLElement>('.gsap\\:name', t.current).forEach((a) => {
                const e = new SplitText(a, { type: 'words,chars' });
                const i = e.chars.length;
                gsap.fromTo(
                  e.chars,
                  {
                    'will-change': 'transform',
                    y: (a) =>
                      (i / 2 -
                        (a < Math.ceil(i / 2)
                          ? a
                          : Math.ceil(i / 2) - Math.abs(Math.floor(i / 2) - a) - 1) +
                        6) *
                      (o ? 60 : 20),
                  },
                  {
                    ease: 'power4.out',
                    duration: 1.2,
                    y: 0,
                    autoAlpha: 1,
                    stagger: { amount: 0.06, from: 'center' },
                  },
                );
              });
            }, 'start+=0.76');
            r.fromTo(
              '.gsap\\:postcard .gsap\\:cover',
              { y: 500, rotate: -28 },
              { y: o ? 220 : 120, rotate: -14, duration: 1.2, ease: 'power4.out' },
              'start+=1',
            );
            r.fromTo(
              '.gsap\\:text',
              { stagger: 0.1, duration: 1, y: 80, autoAlpha: 0, ease: 'power4.out' },
              { y: o ? -24 : 12, autoAlpha: 1 },
              'start+=1',
            );
            r.add(() => {
              (function flip() {
                const a = gsap.timeline();
                gsap.set(t.current, { pointerEvents: 'none' });
                ScrollTrigger.isScrolling() && ScrollTrigger.getAll().forEach((a) => a.kill(false));
                const e = Flip.getState(
                  gsap.utils.toArray<HTMLElement>(
                    '.gsap\\:poster\\/source, .gsap\\:poster\\/destination',
                    t.current,
                  ),
                );
                const i = Flip.getState(
                  gsap.utils.toArray<HTMLElement>(
                    '.gsap\\:title\\/source, .gsap\\:title\\/destination',
                    t.current,
                  ),
                );
                const o = Flip.getState(
                  gsap.utils.toArray<HTMLElement>(
                    '.gsap\\:frame\\/source, .gsap\\:frame\\/destination',
                    t.current,
                  ),
                );
                const n = Flip.getState(
                  gsap.utils.toArray<HTMLElement>(
                    '.gsap\\:stamp\\/source, .gsap\\:stamp\\/destination',
                    t.current,
                  ),
                );
                const r = Flip.getState(
                  gsap.utils.toArray<HTMLElement>(
                    '.gsap\\:shadow\\/source, .gsap\\:shadow\\/destination',
                    t.current,
                  ),
                );
                gsap.utils
                  .toArray<Element>(
                    '.gsap\\:poster\\/source, \n         .gsap\\:title\\/source,\n         .gsap\\:frame\\/source,\n         .gsap\\:stamp\\/source,\n         .gsap\\:shadow\\/source',
                    t.current,
                  )
                  .forEach((a) => a.classList.add('active'));
                gsap.utils
                  .toArray<Element>(
                    '.gsap\\:poster\\/destination, \n         .gsap\\:title\\/destination, \n         .gsap\\:frame\\/destination,\n         .gsap\\:stamp\\/destination,\n         .gsap\\:shadow\\/destination',
                    t.current,
                  )
                  .forEach((a) => a.classList.add('active'));
                a.add(
                  Flip.from(e, {
                    scale: false,
                    duration: 2.02,
                    stagger: 0.064,
                    toggleClass: 'flipping',
                    ease: 'expo.inOut',
                  }),
                  'start',
                );
                a.add(
                  Flip.from(i, {
                    absolute: true,
                    scale: true,
                    fade: !j,
                    duration: 2.164,
                    stagger: 0.032,
                    toggleClass: 'flipping',
                    ease: 'expo.inOut',
                  }),
                  'start',
                );
                a.add(
                  Flip.from(o, {
                    scale: true,
                    simple: false,
                    duration: 2,
                    toggleClass: 'flipping',
                    ease: 'expo.inOut',
                  }),
                  'start',
                );
                a.add(
                  Flip.from(n, {
                    scale: true,
                    duration: 2,
                    toggleClass: 'flipping',
                    ease: 'expo.inOut',
                  }),
                  'start',
                );
                a.add(
                  Flip.from(r, {
                    scale: true,
                    duration: 2.064,
                    toggleClass: 'flipping',
                    ease: 'expo.inOut',
                  }),
                  'start',
                );
                j ||
                  a.to(
                    '.gsap\\:stamp\\/destination g',
                    { y: (a) => (a % 2 == 0 ? -1 : 1) * 180, duration: 1.18, ease: 'expo.inOut' },
                    'start',
                  );
              })();
            });
            r.to({}, { duration: 2 });
            r.add(() => {
              n?.start();
            });
            x(r);
          },
        );
    },
    { scope: t, dependencies: [D, S, j, n], revertOnUpdate: true },
  );

  if (!(S || j)) return null;
  return (
    <aside
      id="poster-leave"
      ref={t}
      className={clsx('fixed inset-0 z-5 overflow-hidden pointer-events-none grid', 'gsap:hidden')}
    >
      <div className={clsx('absolute inset-0 bg-black/40', 'opacity-0', 'gsap:backdrop')} />
      <PathShape
        className={clsx('col-start-1 col-end-2 row-start-1 row-end-2', 'ml-curve')}
        style={{ fill: D.bg }}
      />
      <div
        className={clsx(
          'relative col-start-1 col-end-2 row-start-1 row-end-2 grid place-items-center h-dvh',
          'gsap:view',
        )}
      >
        <div
          className={clsx(
            'absolute inset-0 flex items-center justify-center text-center',
            'gsap:mountain',
          )}
        >
          <div className="group/next">
            <div className="relative">
              <div
                style={{ color: D.fg }}
                className={clsx(
                  'relative z-1 ml-title preview mb-2',
                  'flex flex-col items-center justify-center',
                )}
              >
                <span
                  className={clsx(
                    'inline-block whitespace-nowrap',
                    'gsap:name',
                    'gsap:title/source',
                  )}
                  data-flip-id={`${D.slug}:name1`}
                >
                  {D.name.split('\n')[0]}
                </span>
                <span
                  className={clsx(
                    'inline-block whitespace-nowrap',
                    'gsap:name',
                    'gsap:title/source',
                  )}
                  data-flip-id={`${D.slug}:name2`}
                >
                  {D.name.split('\n')[1]}
                </span>
              </div>
              <div className={clsx('gsap:text', 'inline-block relative z-2')}>
                <p
                  className={clsx(
                    'inline-flex flex-col',
                    'ml-body leading-tight',
                    'lg:flex-row',
                    'gsap:title/source',
                  )}
                  data-flip-id={`${D.slug}:body`}
                >
                  <span>{D.location}</span> <span className="max-lg:hidden"> - </span>{' '}
                  <span>{D.caption}</span>
                </p>
              </div>
            </div>
            <div
              className={clsx(
                'absolute bottom-0 left-0 right-0 z-5 mx-auto',
                'max-w-xs lg:max-w-md',
                'gsap:postcard',
              )}
            >
              <PosterCard poster={D} />
            </div>
          </div>
        </div>
      </div>
      {j ? <FlipIndex poster={D} /> : <FlipHero poster={D} />}
    </aside>
  );
}
