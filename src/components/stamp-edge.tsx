'use client';
import { useLayoutEffect, useRef, useState } from 'react';

/**
 * 邮票齿孔边框（效果来源：francobollimontilessini.com 复刻 · Stamp 组件概念）。
 * 程序生成 evenodd path：白色边框带 + 内窗边缘的半圆咬合齿，
 * fill 覆盖为纸面背景色，色卡从「被咬出齿孔」的窗口露出——经典邮票形态。
 */
function stampPath(w: number, h: number, r: number, pitch: number, inset: number): string {
  const parts: string[] = [];

  /**
   * 沿一条边布置半圆齿。dir: 行进方向; normal: 齿的凸出方向。
   * 全部顺时针行走，齿弧 sweep=1，凸向 normal 一侧。
   */
  function edge(
    x: number,
    y: number,
    dx: number,
    dy: number,
    nx: number,
    ny: number,
    len: number,
  ) {
    const count = Math.max(1, Math.round(len / pitch));
    const step = len / count;
    const gap = step - 2 * r;
    let cx = x;
    let cy = y;
    parts.push(`L ${cx + (dx * gap) / 2} ${cy + (dy * gap) / 2}`);
    cx += (dx * gap) / 2;
    cy += (dy * gap) / 2;
    for (let i = 0; i < count; i += 1) {
      const tx = cx + dx * 2 * r;
      const ty = cy + dy * 2 * r;
      parts.push(`A ${r} ${r} 0 0 1 ${tx} ${ty}`);
      cx = tx;
      cy = ty;
      if (i < count - 1) {
        parts.push(`L ${cx + dx * gap} ${cy + dy * gap}`);
        cx += dx * gap;
        cy += dy * gap;
      }
    }
    parts.push(`L ${x + dx * len} ${y + dy * len}`);
  }

  // 外轮廓：带齿边框（顺时针，齿凸向卡内）
  parts.push('M 0 0');
  edge(0, 0, 1, 0, 0, 1, w);
  parts.push(`L ${w} 0`);
  edge(w, 0, 0, 1, -1, 0, h);
  parts.push(`L ${w} ${h}`);
  edge(w, h, -1, 0, 0, -1, w);
  parts.push(`L 0 ${h}`);
  edge(0, h, 0, -1, 1, 0, h);
  parts.push('Z');

  // 内窗：边缘齿凸向窗口内部（咬进色卡 = 齿孔视觉效果）
  const iw = inset + r;
  const ew = w - 2 * iw;
  const eh = h - 2 * iw;
  edge(iw, iw, 1, 0, 0, 1, ew);
  edge(w - iw, iw, 0, 1, -1, 0, eh);
  edge(w - iw, h - iw, -1, 0, 0, -1, ew);
  edge(iw, h - iw, 0, -1, 1, 0, eh);
  parts.push('Z');

  return parts.join(' ');
}

export function StampEdge({
  color = 'var(--paper)',
  radius = 7,
  pitch = 22,
  inset = 8,
  className,
}: {
  /** 齿孔填充色 = 卡片所在容器背景色 */
  color?: string;
  radius?: number;
  pitch?: number;
  inset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<[number, number]>([0, 0]);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setSize([entry.contentRect.width, entry.contentRect.height]);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const [w, h] = size;
  const d = w > 40 && h > 40 ? stampPath(w, h, radius, pitch, inset) : '';
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={className}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 3 }}
    >
      {d ? (
        <svg width="100%" height="100%" viewBox={`0 0 ${w} ${h}`}>
          <path d={d} fill={color} fillRule="evenodd" />
        </svg>
      ) : null}
    </div>
  );
}
