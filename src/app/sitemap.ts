import type { MetadataRoute } from 'next';
import { listMetadata, getSystemContent } from '@/lib/content/server';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  if (!process.env.SITE_URL) return [];
  const origin = process.env.SITE_URL.replace(/\/$/, '');
  return [
    { url: origin + '/' },
    ...listMetadata().map((s) => ({
      url: origin + `/systems/${s.slug}/`,
      lastModified: getSystemContent(s.slug).manifest.extraction.extracted_at,
    })),
  ];
}
