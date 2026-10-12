import Link from 'next/link';
export function Brand({ href = '/' }: { href?: string }) {
  return (
    <Link className="wordmark" href={href} prefetch={false} aria-label="specora 规范库">
      <img
        className="brand-symbol"
        src="/brand/symbol.png"
        width="50"
        height="50"
        alt=""
        aria-hidden="true"
      />
      <img
        className="brand-wordmark"
        src="/brand/wordmark.png"
        width="150"
        height="50"
        alt="specora"
        fetchPriority="high"
      />
    </Link>
  );
}
