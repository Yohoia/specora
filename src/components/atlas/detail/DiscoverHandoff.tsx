'use client';

import type { PosterProps } from '@/lib/atlas/types';
import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { usePreviousPath } from '@/lib/atlas/store';
import { FlipHero } from '@/components/atlas/shared/FlipHero';

// Extracted from BrandDetailPage.tsx; preserve the existing animation selectors and timing.

/* ===== N: Description（源 L371-460） ===== */
export function DiscoverHandoff({ poster: t }: PosterProps) {
  const n = useRef<HTMLElement>(null);
  const { previousPath: previous } = usePreviousPath();
  const [active] = useState((previous ?? '').replace(/\/$/, '') === '/discover');
  useGSAP(
    () => {
      if (!active || !n.current) return;
      const layers = gsap.utils.toArray<HTMLElement>(
        [
          '.gsap\\:poster\\/destination',
          '.gsap\\:title\\/destination',
          '.gsap\\:frame\\/destination',
          '.gsap\\:stamp\\/destination',
          '.gsap\\:shadow\\/destination',
        ].join(', '),
        n.current,
      );
      layers.forEach((layer) => layer.classList.add('active'));
      gsap.set(n.current.querySelectorAll('.gsap\\:stamp\\/destination g'), { autoAlpha: 0 });
      const poster = n.current.querySelector<HTMLElement>('.gsap\\:poster\\/destination');
      const tl = gsap.timeline();
      if (poster) {
        tl.fromTo(poster, { scale: 1.002 }, { scale: 1, duration: 0.58, ease: 'power2.out' }, 0);
      }
      tl.fromTo(
        n.current,
        { autoAlpha: 1 },
        { autoAlpha: 0, duration: 0.62, ease: 'power2.inOut' },
        0.1,
      ).set(n.current, { display: 'none' });
    },
    { scope: n, dependencies: [active, t.slug] },
  );
  if (!active) return null;
  return (
    <aside
      id="discover-handoff"
      ref={n}
      aria-hidden="true"
      className="fixed inset-0 z-6 pointer-events-none"
    >
      <FlipHero poster={t} />
    </aside>
  );
}
