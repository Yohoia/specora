'use client';
import { createContext, useContext, useEffect, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { RuntimeLoader } from '@rive-app/canvas-lite';
import gsap from 'gsap';
import { CursorProvider } from './CursorProvider';
import { SitePageTransition } from './PageTransition';
import { Header } from './Header';
import { makeBrandPosters } from '../data/brands';
RuntimeLoader.setWasmUrl('/reference/runtime/rive.wasm');
const ItemsContext = createContext([]);
export const useReferenceItems = () => useContext(ItemsContext);
export function ReferenceRuntime({ systems, children }) {
  const items = useMemo(() => makeBrandPosters(systems), [systems]);
  const pathname = usePathname();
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
      document.querySelector('meta[name="theme-color"]') ?? document.createElement('meta');
    theme.name = 'theme-color';
    const activeItem = items.find((item) => pathname?.startsWith(`/systems/${item.slug}`));
    theme.content = pathname?.startsWith('/about')
      ? '#4b9cff'
      : (activeItem?.bg ?? items[0]?.bg ?? '#51B37C');
    if (!theme.isConnected) document.head.appendChild(theme);
  }, [items, pathname]);
  return (
    <ItemsContext.Provider value={items}>
      <div className="lessinia-site __variable_2ef068 __variable_67c7a4">
        <CursorProvider>
          <SitePageTransition>
            <Header />
            {children}
          </SitePageTransition>
          <aside className="reference-paper" aria-hidden="true">
            <img src="/reference/images/paper.jpg" alt="" />
            <img className="reference-shadows" src="/reference/images/shadows.jpg" alt="" />
          </aside>
        </CursorProvider>
      </div>
    </ItemsContext.Provider>
  );
}
