'use client';
import PosterPage from './PosterPage';
import { useReferenceItems } from './ReferenceRuntime';
export default function BrandDetail({ slug, children }) {
  const items = useReferenceItems();
  const index = items.findIndex((item) => item.slug === slug);
  if (index < 0) return children;
  return (
    <PosterPage key={slug} poster={items[index]} next={items[(index + 1) % items.length]}>
      {children}
    </PosterPage>
  );
}
