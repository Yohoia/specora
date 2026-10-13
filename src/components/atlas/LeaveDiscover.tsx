'use client';
import type { PosterProps } from '@/lib/atlas/types';
// 源行号: mirror/_pretty/130.e97060b8f79ddb74.js:50-132 (module 3086)
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import clsx from 'clsx';
import { usePageTransition } from '@/components/atlas/PageTransition';
import { usePreviousPath } from '@/lib/atlas/store';
import { PathShape, pathSteps } from '@/components/atlas/PathShape';

gsap.registerPlugin(useGSAP);

export function LeaveDiscover(_props: PosterProps) {
  void _props;
  const n = useRef<HTMLElement>(null);
  const { nextPath: d } = usePreviousPath();
  const { createPageTransition: p } = usePageTransition();
  const f = '/discover' === d;

  useGSAP(
    () => {
      if (!f) return;
      const e = document.getElementById('page-content');
      const t = document.querySelector('meta[name="theme-color"]');
      p(
        gsap
          .timeline({ paused: true })
          // Scoped selectors only match descendants, not the hidden root itself.
          .set(n.current, { autoAlpha: 1 })
          .set('.gsap\\:path', { attr: { d: pathSteps.step1.unfilled } })
          .to(
            '.gsap\\:path',
            { duration: 0.8, ease: 'power4.in', attr: { d: pathSteps.step1.inBetween.curve1 } },
            'same',
          )
          .to('.gsap\\:backdrop', { duration: 0.8, autoAlpha: 1 }, 'same+=0.4')
          .to(e, { y: -280, duration: 0.8, ease: 'power4.in' }, 'same+=0.4')
          .to(
            '.gsap\\:path',
            { duration: 0.3, ease: 'power1', attr: { d: pathSteps.step1.filled } },
            'same+=0.8',
          )
          .to(
            { color: t?.getAttribute('content') },
            {
              color: '#51B37C',
              duration: 0.4,
              ease: 'none',
              onUpdate() {
                t?.setAttribute('content', this.targets()[0].color);
              },
            },
            'same+=0.68',
          ),
      );
    },
    { scope: n, dependencies: [f], revertOnUpdate: true },
  );

  if (!f) return null;
  return (
    <aside
      ref={n}
      id="about-leave"
      className={clsx('fixed inset-0 z-5 overflow-hidden pointer-events-none grid', 'gsap:hidden')}
    >
      <div className={clsx('absolute inset-0 bg-black/40', 'opacity-0', 'gsap:backdrop')} />
      <PathShape
        className={clsx('col-start-1 col-end-2 row-start-1 row-end-2', 'ml-curve')}
        style={{ fill: '#51B37C' }}
      />
    </aside>
  );
}
