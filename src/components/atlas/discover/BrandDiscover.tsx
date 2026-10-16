'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import DiscoverPage from './DiscoverPage';
import Link from '@/components/atlas/transitions/TransitionLink';
import { usePageTransition } from '@/components/atlas/transitions/PageTransition';
import { useAtlasItems } from '@/components/atlas/shell/AtlasProvider';
import { useCursor } from '@/components/atlas/shell/CursorProvider';
import { useLocationSearch } from '@/hooks/use-location-search';
import { filterBrandPosters } from '@/lib/atlas/data/brands';
import styles from './DiscoverPage.module.css';

gsap.registerPlugin(useGSAP);

export default function BrandDiscover() {
  const items = useAtlasItems();
  const query = useLocationSearch();
  const q = new URLSearchParams(query).get('q') ?? '';
  const search = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLElement>(null);
  const entrance = useRef<gsap.core.Timeline | null>(null);
  const { createPageTransition } = usePageTransition();
  const { setCursor } = useCursor();
  const filtered = filterBrandPosters(items, q);
  const background = items[0]?.bg ?? '#51B37C';

  useGSAP(
    () => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      // Animate the actual cards, never their parent: FlipHero's fixed layers
      // must keep the viewport as their containing block.
      entrance.current = gsap
        .timeline({
          delay: 0.06,
          defaults: {
            autoAlpha: 0,
            ease: 'power2.out',
            clearProps: 'transform,opacity,visibility',
          },
        })
        .from('[data-discover-navigation] a', { y: 14, duration: 0.7 }, 0)
        .from('[data-discover-intro]', { y: 28, duration: 1 }, 0.06)
        .from(
          '[data-resource-item], [data-discover-empty]',
          {
            y: 40,
            duration: 1.1,
            stagger: 0.08,
          },
          0.2,
        );
      return () => {
        entrance.current = null;
      };
    },
    { scope: root },
  );

  useEffect(() => {
    setCursor({ indications: [] });
    window.dispatchEvent(new Event('menu-enter'));
  }, [setCursor]);

  function update(value: string) {
    const params = new URLSearchParams(location.search);
    if (value) params.set('q', value);
    else params.delete('q');
    history.replaceState(history.state, '', '/discover/' + (params.size ? '?' + params : ''));
    window.dispatchEvent(new Event('specora:location'));
  }

  function returnHome() {
    createPageTransition(
      gsap
        .timeline({ paused: true })
        // Leave the shared background in place while the router resets scrolling.
        // Every visible element must be gone before that reset, including the back link.
        .to(
          root.current!.querySelectorAll(
            '[data-discover-navigation] a, [data-discover-intro], [data-resource-item], [data-discover-empty]',
          ),
          {
            autoAlpha: 0,
            y: '-=18',
            duration: 0.42,
            stagger: 0.025,
            ease: 'power2.inOut',
          },
        ),
    );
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
    <main
      ref={root}
      id="page-content"
      className={styles.page}
      style={{ '--discover-background': background } as CSSProperties}
      onClickCapture={(event) => {
        if (
          event.button === 0 &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.shiftKey &&
          !event.altKey &&
          (event.target as Element).closest('a')
        ) {
          // Freeze the current source position if navigation interrupts arrival.
          entrance.current?.pause();
        }
      }}
    >
      <nav className={styles.navigation} aria-label="资源导航" data-discover-navigation>
        <Link href="/" className={styles.back} onClick={returnHome}>
          <ArrowLeft size={20} aria-hidden="true" />
          返回首页
        </Link>
      </nav>
      <div className={styles.intro} data-discover-content data-discover-intro>
        <div>
          <h1 className={styles.title}>ALL RESOURCES</h1>
          <output className={styles.count} aria-live="polite">
            {filtered.length} 个品牌
          </output>
        </div>
        <form
          className={styles.search}
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            search.current?.blur();
          }}
        >
          <Search size={20} aria-hidden="true" />
          <input
            ref={search}
            aria-label="搜索品牌、字体或风格"
            placeholder="搜索品牌、字体或设计风格"
            value={q}
            onChange={(event) => update(event.target.value)}
          />
          {q ? (
            <button type="button" aria-label="清除搜索" onClick={() => update('')}>
              <X size={18} aria-hidden="true" />
            </button>
          ) : (
            <kbd>/</kbd>
          )}
        </form>
      </div>
      <div className={styles.collection} data-discover-content>
        {filtered.length ? (
          <DiscoverPage
            key={filtered.map((poster) => poster.slug).join(',')}
            posterItems={filtered}
          />
        ) : (
          <div className={styles.empty} data-discover-empty>
            <h2>{items.length ? '没有找到相关规范' : '暂无已发布的品牌规范'}</h2>
            {q && <button onClick={() => update('')}>显示全部资源</button>}
          </div>
        )}
      </div>
    </main>
  );
}
