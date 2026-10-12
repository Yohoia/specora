'use client';
import { forwardRef } from 'react';
import { usePageTransition } from './PageTransition';
const TransitionLink = forwardRef(function TransitionLink(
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
        onClick?.(event);
        const url = new URL(href, location.href);
        if ((url.pathname.startsWith('/systems/') || url.pathname === '/discover') && !url.search)
          url.search = location.search;
        navigate(url.pathname + url.search);
      }}
    >
      {children}
    </a>
  );
});
export default TransitionLink;
