'use client';
import type { ComponentPropsWithoutRef } from 'react';
import { forwardRef } from 'react';
import { usePageTransition } from './PageTransition';
export type TransitionLinkProps = Omit<ComponentPropsWithoutRef<'a'>, 'href'> & {
  href: string;
  scroll?: boolean;
  prefetch?: boolean;
};
const TransitionLink = forwardRef<HTMLAnchorElement, TransitionLinkProps>(function TransitionLink(
  { href, onClick, scroll, prefetch, children, ...props },
  ref,
) {
  void scroll;
  void prefetch;
  const { navigate } = usePageTransition();
  return (
    <a
      ref={ref}
      href={href}
      {...props}
      onClick={(event) => {
        if (
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          props.target === '_blank'
        )
          return;
        event.preventDefault();
        const url = new URL(href, location.href);
        if ((url.pathname.startsWith('/systems/') || url.pathname === '/discover') && !url.search)
          url.search = location.search;
        // Reject the same route before callers stop scrolling or prepare an exit.
        if (
          (url.pathname.replace(/\/$/, '') || '/') === (location.pathname.replace(/\/$/, '') || '/')
        )
          return;
        onClick?.(event);
        navigate(url.pathname + url.search);
      }}
    >
      {children}
    </a>
  );
});
export default TransitionLink;
