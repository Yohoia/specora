'use client';

import type { ComponentRef, PropsWithChildren } from 'react';
import type { BrandPoster, PosterProps } from '@/lib/atlas/types';
import { useRef, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ReactLenis, useLenis } from 'lenis/react';
import { useCursor } from '@/components/atlas/shell/CursorProvider';
import { NextBrand } from './NextBrand';
import { Hero } from './Hero';
import { Description } from './Description';
import { DiscoverHandoff } from './DiscoverHandoff';
import { EntryOverlay } from './EntryOverlay';

// Extracted from BrandDetailPage.tsx; preserve the existing animation selectors and timing.

type DetailProps = PropsWithChildren<PosterProps & { next?: BrandPoster }>;

/* ===== D: Page（源 L871-1060） ===== */
export default function BrandDetailPage({ poster: s, next: n, children }: DetailProps) {
  const i = useRef<ComponentRef<typeof ReactLenis>>(null);
  const [c, m] = useState(false);
  const { setCursor: h } = useCursor();
  useLenis(
    (e) => {
      if (e.actualScroll > 0.4 * window.innerHeight && !c) {
        h({ indications: [] });
        m(true);
      }
    },
    [c],
  );
  useEffect(() => {
    function e(e: number) {
      i.current?.lenis?.raf(1000 * e);
    }
    gsap.ticker.add(e);
    gsap.ticker.lagSmoothing(0); // Q9: 全局副作用照抄
    gsap.set(document.body, { overflow: 'auto' });
    return () => {
      gsap.ticker.remove(e);
    };
  }, []);
  return (
    <ReactLenis root ref={i} options={{ smoothWheel: true }} autoRaf={false}>
      <article style={{ backgroundColor: s.bg, overflow: 'clip' }} className="relative w-screen">
        <div id="page-content">
          <Hero poster={s} />
          <Description poster={s} />
          <section className="specora-content" id="brand-specification">
            {children}
          </section>
          {n && n.slug !== s.slug && <NextBrand poster={n} />}
        </div>
      </article>
      <DiscoverHandoff poster={s} />
      <EntryOverlay poster={s} />
      <LeavePoster poster={s} />
      <LeaveDiscover poster={s} />
    </ReactLenis>
  );
}

const LeavePoster = dynamic(
  () => import('@/components/atlas/transitions/LeavePoster').then((e) => e.LeavePoster),
  { ssr: false },
);

const LeaveDiscover = dynamic(
  () => import('@/components/atlas/transitions/LeaveDiscover').then((e) => e.LeaveDiscover),
  { ssr: false },
);
