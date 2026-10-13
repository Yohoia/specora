'use client';
import type { PosterItemsProps } from '@/lib/atlas/types';
// 源行号: mirror/_pretty/discover-dbda2073de96a283.js:318-387 (module 8361)
import dynamic from 'next/dynamic';
import { LeavePoster } from '@/components/atlas/LeavePoster';

const InfiniteGrid = dynamic(
  () => import('@/components/atlas/InfiniteGrid').then((e) => e.InfiniteGrid),
  { ssr: false },
);

export default function DiscoverPage({ posterItems: t }: PosterItemsProps) {
  return (
    <>
      <div
        id="page-content"
        className="w-screen h-lvh overflow-hidden"
        style={{ backgroundColor: t[0].bg }}
      >
        <InfiniteGrid
          items={t.length < 6 ? Array.from({ length: 6 }, (_, index) => t[index % t.length]) : t}
        />
      </div>
      <LeavePoster poster={t?.[0]} />
    </>
  );
}
