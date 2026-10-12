'use client';
// 源行号: mirror/_pretty/481.1f4caa99c521af43.js:50-132 (module 4481)
// chunk 63/86 内是同模块的按页变体（内容同字节差异仅 chunk 包装）
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import clsx from 'clsx';
import { usePageTransition } from '@/reference/components/PageTransition';
import { usePreviousPath } from '@/reference/lib/store';
import { PathShape, pathSteps } from '@/reference/components/PathShape';

gsap.registerPlugin(useGSAP);

export function LeaveAbout(e) {
  let { poster: t } = e;
  const n = useRef(null);
  const { nextPath: d } = usePreviousPath();
  const { createPageTransition: p } = usePageTransition();
  const f = '/about' === d;

  useGSAP(
    () => {
      if (!f) return;
      const e = document.getElementById('page-content');
      const t = document.querySelector('meta[name="theme-color"]');
      p(
        gsap
          .timeline({ paused: true })
          .set('.gsap\\:hidden', { autoAlpha: 1 })
          .set('.gsap\\:path', { attr: { d: pathSteps.step1.unfilled } })
          .to('.gsap\\:backdrop', { duration: 0.8, autoAlpha: 1 }, 'same+=0.4')
          .to(e, { y: -280, duration: 0.8, ease: 'power4.in' }, 'same+=0.4')
          .to(
            '.gsap\\:path',
            { duration: 0.8, ease: 'power4.in', attr: { d: pathSteps.step1.inBetween.curve1 } },
            'same',
          )
          .to(
            '.gsap\\:path',
            { duration: 0.3, ease: 'power1', attr: { d: pathSteps.step1.filled } },
            'same+=0.8',
          )
          .to(
            { color: t?.getAttribute('content') },
            {
              color: '#4b9cff',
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
    { scope: n, dependencies: [f] },
  );

  if (!f) return null;
  return (
    <aside
      ref={n}
      id="about-leave"
      className={clsx('fixed inset-0 w-screen z-5 overflow-hidden pointer-events-none grid')}
    >
      <div className={clsx('absolute inset-0 bg-black/40', 'opacity-0', 'gsap:backdrop')} />
      <PathShape
        className={clsx('ml-curve', 'col-start-1 col-end-2 row-start-1 row-end-2')}
        style={{ fill: '#4b9cff' }}
      />
    </aside>
  );
}
