'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import type { Summary } from '@/lib/content-schema';
import { StampCard } from './stamp-card';

function specimenFont(name: string) {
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

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const h = ((seed * (i + 1) * 9301 + 49297) % 233280) / 233280;
    const j = Math.floor(h * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface Dims {
  cardW: number;
  cardH: number;
  gutter: number;
}

/**
 * 无限拖拽邮票网格（效果来源：francobollimontilessini.com /discover 的 InfiniteGrid）。
 * 5 行 × N 列，拖拽可无限滚动（行列同时回绕），卡片按距光标距离缩放。
 */
export function InfiniteGrid({
  items,
  href,
  onCardHover,
  onCardLeave,
}: {
  items: Summary[];
  href: (slug: string) => string;
  onCardHover?: (bg: string) => void;
  onCardLeave?: () => void;
}) {
  const reduced = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState<Dims>({ cardW: 280, cardH: 374, gutter: 28 });
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 90, damping: 24, mass: 0.8 });
  const springY = useSpring(y, { stiffness: 90, damping: 24, mass: 0.8 });
  const mouseX = useMotionValue(-1);
  const mouseY = useMotionValue(-1);

  const ROWS = 5;
  const rows = useMemo(
    () => Array.from({ length: ROWS }, (_, i) => seededShuffle(items, i + 1)),
    [items],
  );

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      const vw = el.clientWidth;
      const isDesktop = vw >= 1024;
      const cardW = isDesktop ? Math.max(220, vw * 0.16) : Math.max(200, vw * 0.36);
      const cardH = cardW * 1.334;
      setDims({ cardW, cardH, gutter: isDesktop ? vw * 0.024 : vw * 0.05 });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    function move(e: PointerEvent) {
      const bounds = el!.getBoundingClientRect();
      mouseX.set(e.clientX - bounds.left);
      mouseY.set(e.clientY - bounds.top);
    }
    el.addEventListener('pointermove', move, { passive: true });
    return () => el.removeEventListener('pointermove', move);
  }, [mouseX, mouseY]);

  if (items.length === 0) return null;

  return (
    <div ref={stage} className={`infinite-grid-stage${reduced ? ' is-static' : ''}`}>
      <motion.div
        className="infinite-grid-container"
        drag={!reduced}
        dragConstraints={{ left: -10000, right: 10000, top: -10000, bottom: 10000 }}
        dragElastic={0.08}
        dragTransition={{ power: 0.2, timeConstant: 200, bounceStiffness: 60, bounceDamping: 20, restDelta: 0.5 }}
        style={{ x: springX, y: springY }}
        onPointerEnter={() => onCardHover?.(items[0]?.summary.palette[0] ?? '#fff')}
        onPointerLeave={() => onCardLeave?.()}
      >
        {rows.map((row, rowIndex) => (
          <GridRow
            key={rowIndex}
            row={row}
            rowIndex={rowIndex}
            rows={ROWS}
            dims={dims}
            springX={springX}
            springY={springY}
            mouseX={mouseX}
            mouseY={mouseY}
            href={href}
            onCardHover={onCardHover}
            onCardLeave={onCardLeave}
          />
        ))}
      </motion.div>
    </div>
  );
}

function GridRow({
  row,
  rowIndex,
  rows,
  dims,
  springX,
  springY,
  mouseX,
  mouseY,
  href,
  onCardHover,
  onCardLeave,
}: {
  row: Summary[];
  rowIndex: number;
  rows: number;
  dims: Dims;
  springX: MotionValue<number>;
  springY: MotionValue<number>;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  href: (slug: string) => string;
  onCardHover?: (bg: string) => void;
  onCardLeave?: () => void;
}) {
  const { cardH, gutter } = dims;
  const totalRowH = cardH + gutter;
  const rowY = useTransform(springY, (v: number) => {
    const total = rows * totalRowH;
    const raw = rowIndex * totalRowH + v;
    return (((raw % total) + total) % total) - totalRowH;
  });
  const repeated = row.length < 8 ? [...row, ...row, ...row] : row;
  const isOdd = rowIndex % 2 === 1;

  return (
    <motion.div className="infinite-grid-row" style={{ y: rowY, height: cardH }}>
      {repeated.map((system, colIndex) => (
        <GridItem
          key={`${system.slug}-${colIndex}`}
          system={system}
          colIndex={colIndex}
          totalCols={repeated.length}
          isOdd={isOdd}
          rowIndex={rowIndex}
          dims={dims}
          springX={springX}
          springY={springY}
          mouseX={mouseX}
          mouseY={mouseY}
          href={href}
          onCardHover={onCardHover}
          onCardLeave={onCardLeave}
        />
      ))}
    </motion.div>
  );
}

function GridItem({
  system,
  colIndex,
  totalCols,
  isOdd,
  rowIndex,
  dims,
  springX,
  springY,
  mouseX,
  mouseY,
  href,
  onCardHover,
  onCardLeave,
}: {
  system: Summary;
  colIndex: number;
  totalCols: number;
  isOdd: boolean;
  rowIndex: number;
  dims: Dims;
  springX: MotionValue<number>;
  springY: MotionValue<number>;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  href: (slug: string) => string;
  onCardHover?: (bg: string) => void;
  onCardLeave?: () => void;
}) {
  const { cardW, cardH, gutter } = dims;
  const step = cardW + gutter;

  const itemX = useTransform(springX, (v: number) => {
    const total = totalCols * step;
    const raw = colIndex * step + v + (isOdd ? -step * 0.5 : 0);
    return (((raw % total) + total) % total) - step;
  });

  const distance = useTransform(
    [springX, springY, mouseX, mouseY] as [MotionValue<number>, MotionValue<number>, MotionValue<number>, MotionValue<number>],
    ([cx, cy, mx, my]: number[]) => {
      if (mx < 0 || my < 0) return 1;
      const px = colIndex * step + cx + (isOdd ? -step * 0.5 : 0) + cardW / 2;
      const py = rowIndex * (cardH + gutter) + cy + cardH / 2;
      return Math.min(1, Math.hypot(px - mx, py - my) / 800);
    },
  );
  const scale = useTransform(distance, [0, 1], [1.05, 0.82]);

  const preview = system.summary.preview;
  const font = system.summary.font_families[0];

  return (
    <motion.div
      className="infinite-grid-item"
      style={{ x: itemX, width: cardW, height: cardH, scale }}
    >
      <StampCard
        href={href(system.slug)}
        name={system.name}
        source={system.source_url}
        palette={system.summary.palette}
        background={preview?.background ?? system.summary.palette[0]}
        foreground={preview?.foreground ?? '#191a1d'}
        fontFamily={specimenFont(font)}
        onHover={() =>
          onCardHover?.(preview?.background ?? system.summary.palette[0])
        }
        onLeave={onCardLeave}
      />
    </motion.div>
  );
}
