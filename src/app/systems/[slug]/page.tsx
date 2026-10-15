import { listMetadata, getSystemContent } from '@/lib/content/server';
import { SpecPage } from '@/components/spec/SpecPage';
import BrandDetail from '@/components/atlas/detail/BrandDetail';
import { notFound } from 'next/navigation';
export const dynamicParams = false;
export function generateStaticParams() {
  const params = listMetadata().map((s) => ({ slug: s.slug }));
  // Static export requires one param even with no content. This reserved slug renders 404.
  return params.length ? params : [{ slug: '__empty__' }];
}
function assertSystemExists(slug: string) {
  if (!listMetadata().some((system) => system.slug === slug)) notFound();
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  assertSystemExists(slug);
  const v = getSystemContent(slug);
  return { title: v.system.name + ' 设计规范', description: v.manifest.summary.description };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  assertSystemExists(slug);
  return (
    <BrandDetail slug={slug}>
      <SpecPage slug={slug} />
    </BrandDetail>
  );
}
