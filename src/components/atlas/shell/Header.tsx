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
import { ArrowUpRight } from 'lucide-react';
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

function GitHubSourceLink() {
  const link = useRef<HTMLAnchorElement>(null);
  const { setCursor } = useCursor();
  const enter = () => {
    const { top, right, height } = link.current!.getBoundingClientRect();
    setCursor({ x: right, y: top + height / 2, indications: [] });
  };
  const leave = () => {
    setCursor({ x: null, y: null });
  };

  return (
    <a
      ref={link}
      className="reference-header-action reference-github-ticket relative inline-block cursor-pointer ml-body leading-none p-4"
      href="https://github.com/Yohoia/yoho-speckit"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="在 GitHub 打开 yoho-speckit"
      title="打开 GitHub · yoho-speckit"
      onMouseEnter={enter}
      onMouseLeave={leave}
      onFocus={enter}
      onBlur={leave}
    >
      <span className="reference-github-content">
        <svg className="reference-github-mark" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 .5A11.5 11.5 0 0 0 8.36 23c.58.11.79-.25.79-.56v-2.2c-3.23.7-3.91-1.38-3.91-1.38-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.58-.3-5.29-1.29-5.29-5.76 0-1.27.45-2.31 1.2-3.12-.12-.3-.52-1.48.11-3.08 0 0 .98-.31 3.2 1.19A11.1 11.1 0 0 1 12 5.9c.99 0 1.98.13 2.91.4 2.22-1.5 3.2-1.19 3.2-1.19.63 1.6.23 2.78.11 3.08.75.81 1.2 1.85 1.2 3.12 0 4.48-2.72 5.45-5.31 5.74.42.36.78 1.08.78 2.18v3.21c0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .5Z"
          />
        </svg>
        <span className="reference-github-copy">
          <span>speckit</span>
          <ArrowUpRight className="reference-github-arrow" aria-hidden="true" />
        </span>
      </span>
    </a>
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
          <li className="reference-header-links text-right overflow-hidden pr-2">
            <NavLink scroll={false} href="/discover" className="reference-header-action">
              All brands
            </NavLink>
            <GitHubSourceLink />
          </li>
        </ul>
      </nav>
    </header>
  );
}
