'use client';
import type { PropsWithChildren } from 'react';
import PosterPage from './PosterPage';
import { useAtlasItems } from './AtlasProvider';
export default function BrandDetail({ slug, children }: PropsWithChildren<{ slug: string }>) {
  const items = useAtlasItems();
  const index = items.findIndex((item) => item.slug === slug);
  if (index < 0) return children;
  return (
    <PosterPage
      key={slug}
      poster={items[index]}
      next={items.length > 1 ? items[(index + 1) % items.length] : undefined}
    >
      {children}
    </PosterPage>
  );
}
