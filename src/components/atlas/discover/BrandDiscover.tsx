'use client';
import { useEffect, useRef } from 'react';
import DiscoverPage from './DiscoverPage';
import { useAtlasItems } from '@/components/atlas/shell/AtlasProvider';
import { useLocationSearch } from '@/hooks/use-location-search';
import { filterBrandPosters } from '@/lib/atlas/data/brands';
export default function BrandDiscover() {
  const items = useAtlasItems();
  const query = useLocationSearch();
  const q = new URLSearchParams(query).get('q') ?? '';
  const search = useRef<HTMLInputElement>(null);
  const filtered = filterBrandPosters(items, q);
  useEffect(() => {
    // Empty results do not mount the grid that normally reveals the navigation.
    if (!filtered.length) window.dispatchEvent(new Event('menu-enter'));
  }, [filtered.length]);
  function update(value: string) {
    const params = new URLSearchParams(location.search);
    if (value) params.set('q', value);
    else params.delete('q');
    history.replaceState(history.state, '', '/discover/' + (params.size ? '?' + params : ''));
    window.dispatchEvent(new Event('specora:location'));
  }
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        !['INPUT', 'TEXTAREA'].includes(
          event.target instanceof HTMLElement ? event.target.tagName : '',
        )
      ) {
        event.preventDefault();
        search.current?.focus();
      }
      if (event.key === 'Escape') search.current?.blur();
    };
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);
  return (
    <>
      {filtered.length > 0 ? (
        <DiscoverPage key={filtered.map((p) => p.slug).join(',')} posterItems={filtered} />
      ) : (
        <div id="page-content" className="reference-empty">
          <h1>没有找到相关规范</h1>
          <button onClick={() => update('')}>清除搜索</button>
        </div>
      )}
      <form
        className="reference-search"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          search.current?.blur();
        }}
      >
        <span aria-hidden="true">⌕</span>
        <input
          ref={search}
          aria-label="搜索品牌、字体或风格"
          placeholder="搜索品牌、字体或设计风格"
          value={q}
          onChange={(event) => update(event.target.value)}
        />
        {q ? (
          <button type="button" aria-label="清除搜索" onClick={() => update('')}>
            ×
          </button>
        ) : (
          <kbd>/</kbd>
        )}
        <output aria-live="polite">{filtered.length} 个品牌</output>
      </form>
    </>
  );
}
