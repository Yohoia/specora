'use client';

import { forwardRef, useRef, useImperativeHandle } from 'react';
import Link from '@/components/atlas/transitions/TransitionLink';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import clsx from 'clsx';
import { PosterCard } from '@/components/atlas/shared/PosterCard';
import { usePageTransition } from '@/components/atlas/transitions/PageTransition';
import type { SlideHandle, SlideProps } from './types';

// Extracted from HomePage.tsx; preserve the existing animation selectors and timing.
gsap.registerPlugin(Flip);

/* ===== L: Slide（源 L573-770） ===== */
export const Slide = forwardRef<SlideHandle, SlideProps>(function Slide(e, t) {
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
  const { createPageTransition: m } = usePageTransition();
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

const TrackPathLazy = dynamic(
  () => import('@/components/atlas/shared/TrackPath').then((e) => e.TrackPath),
  { ssr: false },
);
