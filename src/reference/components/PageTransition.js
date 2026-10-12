'use client';
// App Router adapter for original module 3106 exit-timeline contract.
import { createContext, useContext, useRef, useEffect, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePreviousPath } from '@/reference/lib/store';
const TransitionContext = createContext({ createPageTransition: () => {}, navigate: () => {} });
export const usePageTransition = () => useContext(TransitionContext);
export function SitePageTransition({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const timeline = useRef(null);
  const busy = useRef(false);
  const initialized = useRef(false);
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      usePreviousPath.getState().historyPushState(pathname.replace(/\/$/, '') || '/');
    }
    busy.current = false;
    timeline.current = null;
    window.scrollTo(0, 0);
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    window.history.scrollRestoration = 'manual';
  }, [pathname]);
  const createPageTransition = useCallback((value) => {
    timeline.current = value;
  }, []);
  const navigate = useCallback(
    async (href) => {
      if (busy.current) return;
      const url = new URL(href, location.href);
      const next = url.pathname.replace(/\/$/, '') || '/';
      if (next === (pathname.replace(/\/$/, '') || '/')) return;
      busy.current = true;
      usePreviousPath.getState().setIsPopStateAction(false);
      usePreviousPath.getState().historyPushState(next);
      // Let source LeaveAbout/LeaveDiscover effects register the exit timeline.
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const exit = timeline.current;
      if (exit && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        exit.play();
        await exit.then();
      }
      // The completed, fixed transition covers this reset. New detail ScrollTriggers
      // must measure at the top, before their layout effects create scrub tweens.
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      ScrollTrigger.clearScrollMemory('manual');
      router.push(url.pathname + url.search, { scroll: false });
    },
    [pathname, router],
  );
  return (
    <TransitionContext.Provider value={{ createPageTransition, navigate }}>
      {children}
    </TransitionContext.Provider>
  );
}
