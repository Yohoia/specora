'use client';
import type { PropsWithChildren } from 'react';
import gsap from 'gsap';
import type { PageTransitionContext } from '@/lib/atlas/types';
// App Router adapter for original module 3106 exit-timeline contract.
import { createContext, useContext, useRef, useEffect, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePreviousPath } from '@/lib/atlas/store';
// Navigation owns scroll-memory resets, including routes without scroll animations.
gsap.registerPlugin(ScrollTrigger);
const TransitionContext = createContext<PageTransitionContext>({
  createPageTransition: () => {},
  navigate: async () => {},
});
export const usePageTransition = () => useContext(TransitionContext);
export function SitePageTransition({ children }: PropsWithChildren) {
  const router = useRouter();
  const pathname = usePathname();
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const busy = useRef(false);
  const navigationId = useRef(0);
  const committedPath = useRef(pathname.replace(/\/$/, '') || '/');
  const cancelNavigation = useCallback(() => {
    navigationId.current++;
    timeline.current?.kill();
  }, []);
  useEffect(() => {
    const onPopState = () => {
      const next = location.pathname.replace(/\/$/, '') || '/';
      if (next === committedPath.current) return;
      // Update before the destination renders: the returning home reads this
      // history on mount. Also cancel any exit still running on the old page.
      cancelNavigation();
      busy.current = false;
      usePreviousPath.setState({
        previousPath: committedPath.current,
        nextPath: next,
        isPopStateAction: true,
      });
    };
    const restoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.history.scrollRestoration = restoration;
      cancelNavigation();
    };
  }, [cancelNavigation]);
  useEffect(() => {
    const path = pathname.replace(/\/$/, '') || '/';
    committedPath.current = path;
    usePreviousPath.getState().historyPushState(path);
    usePreviousPath.getState().setIsPopStateAction(false);
    busy.current = false;
    timeline.current = null;
    window.scrollTo(0, 0);
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }, [pathname]);
  const createPageTransition = useCallback((value: gsap.core.Timeline) => {
    timeline.current = value;
  }, []);
  const navigate = useCallback(
    async (href: string) => {
      if (busy.current) return;
      const url = new URL(href, location.href);
      const next = url.pathname.replace(/\/$/, '') || '/';
      if (next === (pathname.replace(/\/$/, '') || '/')) return;
      const id = ++navigationId.current;
      busy.current = true;
      // Fetch while the outgoing animation is still covering the page. Waiting
      // until it finishes adds a frozen frame for the entire route download.
      router.prefetch(url.pathname + url.search);
      usePreviousPath.getState().setIsPopStateAction(false);
      usePreviousPath.getState().historyPushState(next);
      // Let the outgoing page register its exit timeline.
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
      if (id !== navigationId.current) return;
      const exit = timeline.current;
      if (exit && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        exit.play();
        await exit.then();
      }
      if (id !== navigationId.current) return;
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
