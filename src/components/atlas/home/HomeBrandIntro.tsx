'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import Link from '@/components/atlas/transitions/TransitionLink';
import { usePreviousPath } from '@/lib/atlas/store';

// Brand copy comes from the original Specora gallery, composed in the reference visual language.
export default function HomeBrandIntro() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    (_context, contextSafe) => {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      gsap.set('[data-brand-intro]', { autoAlpha: 0 });
      const show = contextSafe!(() => {
        gsap.fromTo(
          '[data-brand-intro]',
          { autoAlpha: 0, y: reduced ? 0 : 28 },
          {
            autoAlpha: 1,
            y: 0,
            duration: reduced ? 0 : 1.2,
            stagger: reduced ? 0 : 0.1,
            ease: 'power4.out',
          },
        );
      });
      window.addEventListener('menu-enter', show, { once: true });
      if (usePreviousPath.getState().previousPath) show();
      return () => window.removeEventListener('menu-enter', show);
    },
    { scope: root },
  );
  return (
    <div ref={root} className="reference-home-intro">
      <h1 lang="en" data-brand-intro>
        <span>Good design,</span>
        <span>made reusable.</span>
      </h1>
      <p className="reference-home-tagline" data-brand-intro>
        每个品牌，都有自己的设计语言。
      </p>
      <p className="reference-home-description" data-brand-intro>
        <span>Specora 整理品牌的色彩、字体与组件。</span>
        <span>阅读、复制、下载，找到下一个项目的起点。</span>
      </p>
      <Link className="reference-home-action" href="/discover" data-brand-intro>
        探索品牌规范 <span aria-hidden="true">↗</span>
      </Link>
    </div>
  );
}
