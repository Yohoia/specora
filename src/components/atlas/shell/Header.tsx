'use client';
import type { TransitionLinkProps } from '@/components/atlas/transitions/TransitionLink';
// 源行号: mirror/_pretty/_app-bf3e08aca0650d4a.js:5052-5195 (module 3937 内嵌 v+b)
import { useRef } from 'react';
import Link from '@/components/atlas/transitions/TransitionLink';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import SplitText from 'gsap/SplitText';
import clsx from 'clsx';
import { usePathname } from 'next/navigation';
import { useCursor } from './CursorProvider';
import { useEvent } from '@/hooks/atlas/use-event';
import { usePreviousPath } from '@/lib/atlas/store';

gsap.registerPlugin(SplitText, useGSAP);

function NavLink({ children, className, ...a }: TransitionLinkProps) {
  const l = useRef<HTMLAnchorElement>(null);
  const c = usePathname();
  const { setCursor: f } = useCursor();
  const active = (c?.replace(/\/$/, '') || '/') === (a.href.replace(/\/$/, '') || '/');
  const { contextSafe: d } = useGSAP(
    () => {
      const t = gsap.utils.toArray<HTMLElement>('span').map(
        (t, e) =>
          new SplitText(t, {
            type: 'chars',
            charsClass: 'gsap:char(' + e + ')',
          }),
      );
      gsap.set('.gsap\\:char\\(1\\)', {
        autoAlpha: 0,
        yPercent: 100,
        rotationX: 90,
      });
      return () => {
        t.forEach((t) => t.revert());
      };
    },
    { scope: l },
  );
  // contextSafe registers this handler; it runs on hover, after the ref is attached.
  // eslint-disable-next-line react-hooks/refs
  const p = d(() => {
    const t = gsap.timeline();
    t.to(
      '.gsap\\:char\\(0\\)',
      { autoAlpha: 0, yPercent: -100, rotationX: 90, stagger: 0.028, ease: 'power2.out' },
      'start',
    );
    t.to(
      '.gsap\\:char\\(1\\)',
      { autoAlpha: 1, yPercent: 0, rotationX: 0, stagger: 0.028, ease: 'power2.out' },
      'start',
    );
    const { top: e, right: n, height: r } = l.current!.getBoundingClientRect();
    f({ x: n, y: e + r / 2, indications: [] });
  });
  return (
    <Link
      aria-label={typeof children === 'string' ? children : undefined}
      onMouseEnter={p}
      onMouseLeave={() => {
        const t = gsap.timeline();
        t.to(
          '.gsap\\:char\\(1\\)',
          { autoAlpha: 0, yPercent: 100, rotationX: 90, stagger: 0.028, ease: 'power2.out' },
          'start',
        );
        t.to(
          '.gsap\\:char\\(0\\)',
          { autoAlpha: 1, yPercent: 0, rotationX: 0, stagger: 0.028, ease: 'power2.out' },
          'start',
        );
        f({ x: null, y: null });
      }}
      ref={l}
      {...a}
      className={clsx(
        'relative inline-block cursor-pointer',
        'ml-body leading-none',
        'p-4',
        "after:content-[''] after:absolute after:-top-0.5 after:bottom-0 after:left-[calc(100%-(0.875rem/2))] after:w-3.5 after:h-3.5 after:rounded-full after:bg-current after:m-auto",
        active ? 'after:opacity-100' : 'after:opacity-0',
        'after:transition-opacity after:duration-500 hover:after:opacity-0',
        className,
      )}
    >
      <div className="relative inline-block">
        <span className="inline-block overflow-hidden">{children}</span>
        <span
          aria-hidden="true"
          className={clsx('inline-block overflow-hidden', 'absolute inset-0')}
        >
          {children}
        </span>
      </div>
    </Link>
  );
}

export function Header() {
  const pathname = usePathname();
  const isDetail = pathname?.startsWith('/systems/');
  const isDiscover = pathname?.replace(/\/$/, '') === '/discover';
  const headerRef = useRef<HTMLElement>(null);
  const menuTimeline = useRef<gsap.core.Timeline | null>(null);
  const previousPath = usePreviousPath((state) => state.previousPath);
  useGSAP(
    () => {
      gsap.set('.gsap\\:menu', { autoAlpha: 1 });
      const timeline = gsap.timeline({ paused: true });
      menuTimeline.current = timeline;
      timeline.from('.gsap\\:menu a', {
        y: 100,
        duration: 1.4,
        ease: 'expo.out',
        stagger: { amount: 0.085, from: 'center' },
      });
      return () => {
        menuTimeline.current = null;
      };
    },
    { scope: headerRef },
  );
  useEvent('menu-enter', () => {
    if (isDiscover) menuTimeline.current?.progress(1);
    else menuTimeline.current?.play();
  });
  useGSAP(
    () => {
      if (
        pathname !== '/' ||
        previousPath?.replace(/\/$/, '') !== '/discover' ||
        matchMedia('(prefers-reduced-motion: reduce)').matches
      )
        return;
      gsap.fromTo(
        '.reference-header-nav',
        { autoAlpha: 0, y: 12 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.75,
          ease: 'power2.out',
          // The menu's base class is hidden until GSAP reveals it.
          clearProps: 'transform',
        },
      );
    },
    { scope: headerRef, dependencies: [pathname], revertOnUpdate: true },
  );
  return (
    <header
      ref={headerRef}
      hidden={isDiscover}
      className={clsx(
        'reference-header top-0 left-0 right-0 z-10',
        isDetail ? 'absolute' : 'fixed',
        'm-4 lg:mx-6 lg:my-6',
      )}
    >
      <nav>
        <ul className="reference-header-nav gsap:hidden gsap:menu">
          <li className="overflow-hidden">
            <Link href="/" className="reference-brand" aria-label="specora 规范库">
              <img
                src="/brand/full.webp"
                className="reference-logo"
                width="210"
                height="70"
                alt="Specora"
                fetchPriority="high"
              />
            </Link>
          </li>
          <li className="text-right overflow-hidden pr-2">
            <NavLink scroll={false} href="/discover">
              All brands
            </NavLink>
          </li>
        </ul>
      </nav>
    </header>
  );
}
