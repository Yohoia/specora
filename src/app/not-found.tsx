import Link from 'next/link';
import { Brand } from '@/components/brand';
export default function NotFound() {
  return (
    <>
      <header className="header">
        <Brand />
      </header>
      <main className="empty">
        <p className="mono">404</p>
        <h1>这份规范还没有公开</h1>
        <p>返回图谱，探索其他品牌的设计语言。</p>
        <Link className="inline-block mt-6 border-b" href="/">
          返回规范库 →
        </Link>
      </main>
    </>
  );
}
