'use client';
import type { PropsWithChildren } from 'react';
import type { Summary } from '@/lib/content/schema';
import type { BrandPoster } from '@/lib/atlas/types';
import { createContext, useContext, useEffect, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { CursorProvider } from './CursorProvider';
import { SitePageTransition } from '@/components/atlas/transitions/PageTransition';
import { Header } from './Header';
import { filterBrandPosters, makeBrandPosters } from '@/lib/atlas/data/brands';
import { useLocationSearch } from '@/hooks/use-location-search';
const ItemsContext = createContext<BrandPoster[]>([]);
export const useAtlasItems = () => useContext(ItemsContext);

function revealTexture(image: HTMLImageElement | null) {
  // The ref also covers cached images that finished before hydration attached onLoad.
  if (image?.complete && image.naturalWidth > 0) image.dataset.loaded = 'true';
}

export function AtlasProvider({ systems, children }: PropsWithChildren<{ systems: Summary[] }>) {
  const items = useMemo(() => makeBrandPosters(systems), [systems]);
  const pathname = usePathname();
  const search = useLocationSearch();
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => gsap.globalTimeline.timeScale(media.matches ? 20 : 1);
    apply();
    media.addEventListener('change', apply);
    return () => {
      media.removeEventListener('change', apply);
      gsap.globalTimeline.timeScale(1);
    };
  }, []);
  useEffect(() => {
    const theme =
      document.querySelector<HTMLMetaElement>('meta[name="theme-color"]') ??
      document.createElement('meta');
    theme.name = 'theme-color';
    const activeItem =
      pathname?.replace(/\/$/, '') === '/discover'
        ? filterBrandPosters(items, new URLSearchParams(search).get('q') ?? '')[0]
        : items.find((item) => item.slug === pathname?.split('/')[2]);
    theme.content = activeItem?.bg ?? items[0]?.bg ?? '#51B37C';
    if (!theme.isConnected) document.head.appendChild(theme);
  }, [items, pathname, search]);
  return (
    <ItemsContext.Provider value={items}>
      <div className="lessinia-site __variable_2ef068 __variable_67c7a4">
        <CursorProvider>
          <SitePageTransition>
            <Header />
            {children}
          </SitePageTransition>
          <aside className="reference-paper" aria-hidden="true">
            <img
              ref={revealTexture}
              onLoad={(event) => revealTexture(event.currentTarget)}
              src="/atlas/images/paper.webp"
              alt=""
              loading="lazy"
              fetchPriority="low"
            />
            <img
              ref={revealTexture}
              onLoad={(event) => revealTexture(event.currentTarget)}
              className="reference-shadows"
              src="/atlas/images/shadows.webp"
              alt=""
              loading="lazy"
              fetchPriority="low"
            />
          </aside>
        </CursorProvider>
      </div>
    </ItemsContext.Provider>
  );
}
