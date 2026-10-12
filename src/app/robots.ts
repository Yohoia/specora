import type { MetadataRoute } from 'next';
export const dynamic = 'force-static';
export default function robots(): MetadataRoute.Robots {
  return process.env.SITE_URL
    ? {
        rules: { userAgent: '*', allow: '/', disallow: '/systems/*/versions/' },
        sitemap: process.env.SITE_URL.replace(/\/$/, '') + '/sitemap.xml',
      }
    : { rules: { userAgent: '*', disallow: '/' } };
}
