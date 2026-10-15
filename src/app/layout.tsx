import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { InteractionProvider } from '@/components/providers/InteractionProvider';
import { AtlasProvider } from '@/components/atlas/shell/AtlasProvider';
import { listSystems } from '@/lib/content/server';
import '@fontsource/noto-serif-sc/400.css';
import './globals.css';
import '@/styles/atlas/generated.css';
import '@/styles/atlas/overrides.css';
const manrope = localFont({
  src: [
    { path: '../fonts/manrope-400.ttf', weight: '400' },
    { path: '../fonts/manrope-500.ttf', weight: '500' },
    { path: '../fonts/manrope-600.ttf', weight: '600' },
  ],
  variable: '--font-manrope',
  display: 'swap',
});
const inter = localFont({
  src: '../fonts/inter-regular.ttf',
  variable: '--font-inter',
  display: 'swap',
});
const geist = localFont({
  src: '../fonts/geist-regular.ttf',
  variable: '--font-geist',
  display: 'swap',
});
export const metadata: Metadata = {
  title: { default: 'specora · 品牌设计规范', template: '%s · specora' },
  description: '探索品牌的设计语言。阅读规范，复制色彩与样式，下载 Markdown、CSS 和 Tokens。',
  robots: process.env.SITE_URL ? { index: true, follow: true } : { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: '#51B37C' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className={`${manrope.variable} ${inter.variable} ${geist.variable}`}>
      <body>
        <InteractionProvider>
          <AtlasProvider systems={listSystems()}>{children}</AtlasProvider>
        </InteractionProvider>
      </body>
    </html>
  );
}
