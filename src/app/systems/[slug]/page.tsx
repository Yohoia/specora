import { listMetadata, getVersion } from '@/lib/content';
import { SpecPage } from '@/components/spec-page';
import BrandDetail from '@/reference/components/BrandDetail';
export const dynamicParams = false;
export function generateStaticParams() {
  return listMetadata().map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const v = getVersion(slug);
  return { title: v.system.name + ' 设计规范', description: v.manifest.summary.description };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <BrandDetail slug={slug}>
      <SpecPage slug={slug} />
    </BrandDetail>
  );
}
