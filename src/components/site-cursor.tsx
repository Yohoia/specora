'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

/**
 * 自定义光标（效果来源：francobollimontilessini.com 复刻 · CursorProvider）。
 * mix-blend-screen 圆点 + lerp 弹性跟随 + 拖拽指示文字。
 * 仅 pointer-fine 设备启用；触摸设备自动禁用。
 */
export function SiteCursor() {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState('');
  const [active, setActive] = useState(false);
  const px = useMotionValue(-100);
  const py = useMotionValue(-100);
  const springX = useSpring(px, { stiffness: 500, damping: 40, mass: 0.4 });
  const springY = useSpring(py, { stiffness: 500, damping: 40, mass: 0.4 });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const raf = requestAnimationFrame(() => setEnabled(true));
    function move(e: PointerEvent) {
      px.set(e.clientX);
      py.set(e.clientY);
    }
    function overGrid(e: PointerEvent) {
      const target = e.target as HTMLElement;
      const grid = target.closest('.infinite-grid-stage');
      const interactive = target.closest('a, button, input');
      if (grid) {
        setLabel('Drag');
        setActive(true);
      } else if (interactive) {
        setLabel('');
        setActive(true);
      } else {
        setLabel('');
        setActive(false);
      }
    }
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerover', overGrid, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', overGrid);
    };
  }, [enabled, px, py]);

  if (!enabled) return null;
  return (
    <div
      ref={ref}
      className="site-cursor"
      style={{ mixBlendMode: 'screen', position: 'fixed', top: 0, left: 0, zIndex: 9999, pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <motion.div
        className={`site-cursor-dot${active ? ' is-active' : ''}`}
        style={{ x: springX, y: springY }}
      >
        {label && <span className="site-cursor-label">{label}</span>}
      </motion.div>
    </div>
  );
}
