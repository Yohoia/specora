'use client';
import { useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { StampCard } from './stamp-card';
import type { Summary } from '@/lib/content-schema';

function DeckCard({
  system,
  index,
  total,
  spacing,
  fold,
  active,
  href,
  onHover,
  onFocus,
}: {
  system: Summary;
  index: number;
  total: number;
  spacing: number;
  fold: MotionValue<number>;
  active: boolean;
  href: string;
  onHover: () => void;
  onFocus: () => void;
}) {
  const reduced = useReducedMotion();
  const position = index - (total - 1) / 2;
  const x = useTransform(fold, [0, 1], [position * spacing, position * spacing * 0.56]);
  const rotation = useTransform(fold, [0, 1], [position * 7, position * 3]);
  const y = useTransform(fold, [0, 1], [Math.abs(position) * 9, Math.abs(position) * 3]);
  const preview = system.summary.preview;
  const font = system.summary.font_families[0];
  return (
    <motion.div
      className="hero-deck-slot"
      style={{
        x,
        y,
        rotate: rotation,
        zIndex: active ? 20 : Math.round(total - Math.abs(position)),
      }}
    >
      <motion.div
        className={`hero-feature-slot${active ? ' is-active' : ''}`}
        animate={{
          y: active && !reduced ? -26 : 0,
          scale: active && !reduced ? 1.06 : 1,
          rotate: active && !reduced ? -rotation.get() : 0,
        }}
        transition={{ type: 'spring', stiffness: 250, damping: 25 }}
        whileTap={reduced ? undefined : { scale: 0.98 }}
        onPointerEnter={onHover}
        onFocus={onFocus}
      >
        <StampCard
          href={href}
          name={system.name}
          source={system.source_url}
          palette={system.summary.palette}
          background={preview?.background ?? system.summary.palette[0]}
          foreground={preview?.foreground ?? '#191a1d'}
          fontFamily={
            font === 'Georgia'
              ? 'Georgia,serif'
              : `var(--font-${font?.toLowerCase() ?? 'manrope'}),sans-serif`
          }
          onHover={onHover}
          onLeave={() => {}}
        />
      </motion.div>
    </motion.div>
  );
}

export function HeroDeck({
  systems,
  href,
}: {
  systems: Summary[];
  href: (slug: string) => string;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const fold = useMotionValue(1);
  const [spacing, setSpacing] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const active = hovered ?? focused;
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const observer = new ResizeObserver(() => {
      const width = parseFloat(getComputedStyle(node).getPropertyValue('--deck-card-width'));
      setSpacing(
        Math.max(
          0,
          Math.min(124, (node.clientWidth - width - 72) / Math.max(1, systems.length - 1)),
        ),
      );
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [systems.length]);
  useEffect(() => {
    if (reduced) {
      fold.set(0);
      return;
    }
    const animation = animate(fold, 0, {
      duration: 0.75,
      delay: 0.12,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => animation.stop();
  }, [fold, reduced]);
  return (
    <motion.div
      ref={stage}
      className="hero-deck"
      aria-label="精选品牌设计规范"
      initial={{ opacity: 0, y: reduced ? 0 : 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.55, delay: reduced ? 0 : 0.12 }}
      onPointerLeave={() => setHovered(null)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null);
      }}
    >
      {systems.map((system, index) => (
        <DeckCard
          key={system.slug}
          system={system}
          index={index}
          total={systems.length}
          spacing={spacing}
          fold={fold}
          active={active === index}
          href={href(system.slug)}
          onHover={() => setHovered(index)}
          onFocus={() => {
            setFocused(index);
            setHovered(null);
          }}
        />
      ))}
    </motion.div>
  );
}
