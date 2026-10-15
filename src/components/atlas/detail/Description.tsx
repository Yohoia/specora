'use client';

import type { PosterProps } from '@/lib/atlas/types';
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitText from 'gsap/SplitText';
import clsx from 'clsx';
import { PosterCard } from '@/components/atlas/shared/PosterCard';

// Extracted from BrandDetailPage.tsx; preserve the existing animation selectors and timing.
gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export function Description({ poster: t }: PosterProps) {
  const s = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const e = new SplitText('.gsap\\:description', { type: 'lines' });
      const t = gsap.timeline({});
      t.from('.gsap\\:postcard', {
        scrollTrigger: {
          id: 'poster-poster',
          trigger: '.gsap\\:postcard',
          scrub: true,
          start: 'top bottom',
          end: 'top top',
        },
        y: 120,
        autoAlpha: 0,
      });
      e.lines.forEach((e) => {
        const s = new SplitText(e, { type: 'words' });
        t.from(s.words, {
          scrollTrigger: {
            id: 'poster-description',
            trigger: e,
            scrub: 1,
            start: 'top bottom',
            end: 'top 75%',
          },
          opacity: 0,
          duration: 1,
          ease: 'none',
          stagger: 0.1,
        });
      });
    },
    { scope: s },
  );
  return (
    <section
      ref={s}
      className={clsx(
        'py-20 md:py-40',
        'text-3xl leading-none font-bold font-neue-montreal uppercase',
        'lg:text-5xl',
      )}
      style={{ backgroundColor: t.bg }}
    >
      <div
        className={clsx(
          'px-8 max-w-[33ch] mx-auto mb-20 space-y-10',
          'md:px-0 md:mb-40 md:space-y-20',
        )}
      >
        <p className={clsx('ml-body opacity-80 whitespace-nowrap')}>{t.caption}</p>
        <p className={clsx('gsap:description')}>{t.description}</p>
      </div>
      <div className={clsx('max-w-xs md:max-w-lg mx-auto', 'gsap:postcard')}>
        <PosterCard poster={t} flipEnabled={false} />
      </div>
    </section>
  );
}
