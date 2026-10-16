'use client';

import { useState } from 'react';
import type { PosterItemsProps } from '@/lib/atlas/types';
import { FlipHero } from '@/components/atlas/shared/FlipHero';
import { GridItem } from './GridItem';
import styles from './DiscoverPage.module.css';

export default function DiscoverPage({ posterItems: items }: PosterItemsProps) {
  const [selected, setSelected] = useState(items[0]);

  return (
    <div>
      <ul className={styles.grid} aria-label="品牌设计资源">
        {items.map((poster, index) => (
          <li key={poster.slug} className="gsap:item" data-resource-item>
            <GridItem poster={poster} index={index} onClick={() => setSelected(poster)} />
          </li>
        ))}
      </ul>
      <FlipHero poster={selected} />
    </div>
  );
}
