import Link from 'next/link';
export function Brand({ href = '/' }: { href?: string }) {
  return (
    <Link className="wordmark" href={href} prefetch={false} aria-label="specora 规范库">
      <img
        className="brand-symbol"
        src="/brand/symbol.webp"
        width="50"
        height="50"
        alt=""
        aria-hidden="true"
        loading="lazy"
      />
      <img
        className="brand-wordmark"
        src="/brand/wordmark.webp"
        width="150"
        height="50"
        alt="specora"
        loading="lazy"
        fetchPriority="low"
      />
    </Link>
  );
}
