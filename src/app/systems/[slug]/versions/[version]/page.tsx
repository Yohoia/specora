import { listMetadata, getVersion } from '@/lib/content';
import { SpecPage } from '@/components/spec-page';
import BrandDetail from '@/reference/components/BrandDetail';
export const dynamicParams = false;
export function generateStaticParams() {
  return listMetadata().flatMap((s) =>
    s.published_versions.map((version) => ({ slug: s.slug, version })),
  );
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; version: string }>;
}) {
  const { slug, version } = await params;
  const v = getVersion(slug, version);
  return {
    title: v.system.name + ' 设计规范 · ' + v.manifest.extraction.extracted_at.slice(0, 10),
    robots: { index: false, follow: true },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string; version: string }>;
}) {
  const { slug, version } = await params;
  return (
    <BrandDetail slug={slug}>
      <SpecPage slug={slug} version={version} />
    </BrandDetail>
  );
}
