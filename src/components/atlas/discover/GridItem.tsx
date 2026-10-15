'use client';

import type { PosterProps, PosterCardHandle } from '@/lib/atlas/types';
import type { TransitionLinkProps } from '@/components/atlas/transitions/TransitionLink';
import { forwardRef, useRef } from 'react';
import Link from '@/components/atlas/transitions/TransitionLink';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import clsx from 'clsx';
import { usePageTransition } from '@/components/atlas/transitions/PageTransition';
import { PosterCard } from '@/components/atlas/shared/PosterCard';

// Extracted from InfiniteGrid.tsx; preserve the existing animation selectors and timing.
gsap.registerPlugin(Flip, DrawSVGPlugin);

type GridItemProps = Omit<TransitionLinkProps, 'href'> &
  PosterProps & {
    index: number;
    onPageTransitionStart?: () => void;
    onPageTransitionEnd?: () => void;
  };

export const GridItem = forwardRef<PosterCardHandle, GridItemProps>(function GridItem(e, t) {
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
