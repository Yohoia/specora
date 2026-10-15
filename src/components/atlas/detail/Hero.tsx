'use client';

import type { PosterProps } from '@/lib/atlas/types';
import { useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitText from 'gsap/SplitText';
import clsx from 'clsx';
import { MountainDivider } from '@/components/atlas/shared/Dividers';
import { SourceSiteLink } from '@/components/atlas/shared/SourceSiteLink';

// Extracted from BrandDetailPage.tsx; preserve the existing animation selectors and timing.
gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/* ===== y: Hero（源 L247-370） ===== */
export function Hero({ poster: s }: PosterProps) {
  const n = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(
        {
          isDesktop: '(min-width: 1024px)',
          isMobile: '(max-width: 1023px)',
        },
        (e) => {
          const a = e.conditions?.isDesktop;
          const i = e.conditions?.isMobile;
          gsap.utils.toArray<Element>('.gsap\\:name', n.current).forEach((e) => {
            const t = new SplitText(e, { type: 'chars' });
            const s = t.chars.length;
            gsap.fromTo(
              t.chars,
              { 'will-change': 'transform' },
              {
                ease: 'power1.in',
                y: (e) =>
                  (s / 2 -
                    (e < Math.ceil(s / 2)
                      ? e
                      : Math.ceil(s / 2) - Math.abs(Math.floor(s / 2) - e) - 1) +
                    6) *
                  (a ? -80 : -24),
                stagger: { amount: 0.076, from: 'center' },
                scrollTrigger: {
                  id: 'poster-hero-name',
                  trigger: n.current,
                  start: 'top top',
                  end: () => (a ? 'bottom bottom' : 'bottom bottom-=20%'),
                  scrub: 1,
                },
              },
            );
          });
          gsap.to('.gsap\\:text', {
            scrollTrigger: {
              id: 'poster-hero-text',
              trigger: n.current,
              scrub: true,
              start: 'top top',
              end: () => (a ? 'center center+=20%' : 'bottom bottom-=20%'),
            },
            autoAlpha: 0,
            ease: 'none',
          });
          i && gsap.from('.gsap\\:mountain', { yPercent: 100, duration: 0.6, ease: 'power4.out' });
        },
      );
    },
    { scope: n },
  );
  return (
    <figure ref={n} className={clsx('relative', 'max-lg:h-lvh', 'lg:aspect-square')}>
      <Image fill priority src={s.image} alt={s.name} className="object-cover" sizes="100vw" />
      <figcaption className="sticky top-20 text-center z-5">
        <h1 className="relative z-1 ml-title mb-2" style={{ color: s.fg }}>
          <span className={clsx('block whitespace-nowrap', 'gsap:name')}>
            {s.name.split('\n')[0]}
          </span>
          <span className={clsx('block whitespace-nowrap', 'gsap:name')}>
            {s.name.split('\n')[1]}
          </span>
        </h1>
        <div className={clsx('gsap:text', 'relative z-10')}>
          <p className={clsx('inline-flex flex-col', 'ml-body leading-tight', 'lg:flex-row')}>
            <SourceSiteLink poster={s} />
          </p>
        </div>
      </figcaption>
      <MountainDivider
        className={clsx('absolute -bottom-px left-0 right-0 z-5', 'gsap:mountain')}
        style={{ fill: s.bg }}
      />
    </figure>
  );
}
