'use client';

import type { PosterItemsProps } from '@/lib/atlas/types';
import { useEffect, Fragment } from 'react';
import dynamic from 'next/dynamic';
import { EntryHero } from './EntryHero';
import { Deck } from './Deck';

// Extracted from HomePage.tsx; preserve the existing animation selectors and timing.

/* ===== G: 页面组合（源 L963-970） ===== */
export default function HomePage({ posterItems: t }: PosterItemsProps) {
  useEffect(() => {
    if (!t.length) window.dispatchEvent(new Event('menu-enter'));
  }, [t.length]);
  if (!t.length)
    return (
      <main id="page-content" className="reference-empty">
        <h1>暂无已发布的品牌规范</h1>
        <p>发布规范后，这里将展示品牌设计图谱。</p>
      </main>
    );
  return (
    <Fragment>
      <Deck items={t} />
      <EntryHero poster={t?.[0]} />
      <LeavePoster inIndex poster={t[0]} />
      <LeaveDiscover poster={t[0]} />
    </Fragment>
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
