'use client';
import { useRef, type ReactNode } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';

/**
 * 卡片 3D 倾斜 + 光标跟随高光
 * （效果来源：francobollimontilessini.com 复刻 · PosterCard tiltEffect）。
 * spring 提供 lerp 平滑（等价源站 rAF t7 插值）；high 光同源站 radial-gradient 数值。
 */
export function TiltCard({
  children,
  max = 4,
  scale = 1.02,
  className,
}: {
  children: ReactNode;
  /** 最大倾角（度） */
  max?: number;
  /** hover 放大 */
  scale?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 260, damping: 28, mass: 0.6 };
  const sx = useSpring(px, spring);
  const sy = useSpring(py, spring);
  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const glowX = useTransform(sx, (v) => `${v * 100}%`);
  const glowY = useTransform(sy, (v) => `${v * 100}%`);

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reduced) return;
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds) return;
    px.set((event.clientX - bounds.left) / bounds.width);
    py.set((event.clientY - bounds.top) / bounds.height);
  }

  function onPointerLeave() {
    px.set(0.5);
    py.set(0.5);
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      onPointerMove={onPointerMove}
      onPointerEnter={onPointerMove}
      onPointerLeave={onPointerLeave}
      whileHover={reduced ? undefined : { scale }}
      transition={spring}
      style={{
        transformPerspective: 800,
        position: 'relative',
        rotateX: reduced ? 0 : rotateX,
        rotateY: reduced ? 0 : rotateY,
      }}
    >
      {children}
      {!reduced && (
        <motion.span
          aria-hidden="true"
          className="tilt-glow"
          style={{ '--x': glowX, '--y': glowY } as React.CSSProperties}
        />
      )}
    </motion.div>
  );
}
