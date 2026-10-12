'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Button } from '@base-ui/react/button';
import { Input } from '@base-ui/react/input';
import { ArrowDown, ArrowUp, Search, X } from 'lucide-react';
import type { Summary } from '@/lib/content-schema';
import { Brand } from './brand';
import { HeroDeck } from './hero-deck';
import { RollChars } from './roll-chars';
import { InfiniteGrid } from './infinite-grid';
import { useLocationSearch, updateGalleryLocation } from './location-search';
export function specimenFont(name: string) {
  return name === 'Manrope'
    ? 'var(--font-manrope),sans-serif'
    : name === 'Georgia'
      ? 'Georgia,serif'
      : name === 'Inter'
        ? 'var(--font-inter),Helvetica,sans-serif'
        : name === 'Geist'
          ? 'var(--font-geist),Helvetica,sans-serif'
          : 'Helvetica,Arial,sans-serif';
}
export function contrast(hex: string) {
  return [1, 3, 5].reduce(
    (n, p, i) => n + parseInt(hex.slice(p, p + 2), 16) * [0.299, 0.587, 0.114][i],
    0,
  ) > 145
    ? '#191A1D'
    : '#FFFFFF';
}
export function Gallery({ systems }: { systems: Summary[] }) {
  const query = useLocationSearch();
  const params = new URLSearchParams(query);
  const q = params.get('q') ?? '';
  const search = useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();
  const gallery = useRef<HTMLElement>(null);
  const [stampBg, setStampBg] = useState('#f5f6f7');
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const focus = p.get('focus');
    if (focus)
      requestAnimationFrame(() => {
        const card = document.getElementById(`card-${focus}`);
        if (!card) return;
        card.focus({ preventScroll: true });
        const bounds = card.getBoundingClientRect();
        if (bounds.top < 116 || bounds.bottom > innerHeight - 96)
          card.scrollIntoView({ block: 'center' });
      });
  }, []);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.key === '/' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)
      ) {
        e.preventDefault();
        search.current?.focus();
      }
      if (e.key === 'Escape' && document.activeElement === search.current) {
        updateGalleryLocation('', '全部');
        search.current?.blur();
      }
    }
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, []);
  const update = updateGalleryLocation;
  const filtered = systems.filter((s) =>
    [s.name, s.category, s.summary.description, ...s.summary.tags, ...s.summary.font_families]
      .join(' ')
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );
  function href(slug: string) {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    return `/systems/${slug}/` + (p.size ? '?' + p : '');
  }
  return (
    <div className="gallery-shell">
      <header className="header gallery-header">
        <Brand />
      </header>
      <main className="masonry-main">
        <motion.section
          className="gallery-hero"
          aria-labelledby="gallery-title"
          initial={{ opacity: 0, y: reduced ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.5 }}
        >
          <h1 id="gallery-title" lang="en">
            <RollChars text="Good design, made reusable." />
          </h1>
          <p className="gallery-hero-description" lang="en">
            Explore the colors, typography, and components behind great brands. Find a starting
            point for your next project.
          </p>
          <HeroDeck systems={systems.slice(0, 6)} href={href} />
          <form
            className="hero-search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              gallery.current?.scrollIntoView({
                block: 'start',
                behavior: reduced ? 'instant' : 'smooth',
              });
            }}
          >
            <Search className="hero-search-icon" size={20} strokeWidth={1.6} aria-hidden="true" />
            <Input
              ref={search}
              placeholder="搜索品牌、字体或设计风格"
              aria-label="搜索品牌、字体或风格"
              value={q}
              onValueChange={(value) => update(value, '全部')}
            />
            {q ? (
              <Button
                className="hero-search-clear"
                onClick={() => {
                  update('', '全部');
                  search.current?.focus();
                }}
                aria-label="清除搜索"
              >
                <X size={18} strokeWidth={1.6} aria-hidden="true" />
              </Button>
            ) : (
              <kbd aria-hidden="true">/</kbd>
            )}
            <Button type="submit" className="hero-search-submit" aria-label="查看搜索结果">
              <ArrowUp size={22} strokeWidth={1.7} aria-hidden="true" />
            </Button>
          </form>
          <div className="hero-browse-meta">
            <p className="hero-result-status" role="status">
              {q ? `找到 ${filtered.length} 个品牌` : ''}
            </p>
          </div>
          <motion.button
            className="hero-read-more"
            aria-controls="brands"
            whileHover={reduced ? undefined : { y: 3 }}
            whileTap={reduced ? undefined : { scale: 0.97 }}
            onClick={() =>
              gallery.current?.scrollIntoView({
                block: 'start',
                behavior: reduced ? 'instant' : 'smooth',
              })
            }
          >
            Read more <ArrowDown size={16} strokeWidth={1.6} aria-hidden="true" />
          </motion.button>
        </motion.section>
        <section
          id="brands"
          ref={gallery}
          className="brand-library stamp-library"
          aria-label="品牌邮票网格"
          style={{ '--stamp-bg': stampBg } as CSSProperties}
        >
          <div className="library-heading">
            <h2>设计规范库</h2>
            <span>{filtered.length} 个品牌 · 拖拽浏览</span>
          </div>
          <div className="stamp-library-bg" aria-hidden="true" />
          <InfiniteGrid
            items={filtered}
            href={href}
            onCardHover={(bg) => setStampBg(bg)}
            onCardLeave={() => setStampBg(filtered[0]?.summary.palette[0] ?? '#f5f6f7')}
          />
        </section>
        {filtered.length === 0 && (
          <motion.section
            className="empty masonry-empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <h2>没有找到相关规范</h2>
            <Button
              onClick={() => {
                update('', '全部');
                search.current?.focus();
              }}
            >
              清除搜索
            </Button>
          </motion.section>
        )}
      </main>
      <footer className="gallery-footer">
        <p>每个品牌，都有自己的设计语言。</p>
      </footer>
    </div>
  );
}
