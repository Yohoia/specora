'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';

/**
 * 完整邮票卡（效果来源：francobollimontilessini.com 复刻 · PosterCard + Stamp）。
 * 整张卡片是一枚邮票：白色纸边 + 外缘齿孔 + 中心色窗 + 品牌 art + 齿孔价标。
 * 无圆角——邮票的边缘是齿，不是圆弧。
 */
function perforationPath(w: number, h: number, r: number, pitch: number): string {
  const parts: string[] = [];
  function edge(x: number, y: number, dx: number, dy: number, len: number) {
    const count = Math.max(2, Math.round(len / pitch));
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

  // 外轮廓（齿凸向卡内）
  parts.push('M 0 0');
  edge(0, 0, 1, 0, w);
  parts.push(`L ${w} 0`);
  edge(w, 0, 0, 1, h);
  parts.push(`L ${w} ${h}`);
  edge(w, h, -1, 0, w);
  parts.push(`L 0 ${h}`);
  edge(0, h, 0, -1, h);
  parts.push('Z');

  // 内窗（齿凸向窗口内部 = 咬进色区）
  const iw = r + 14;
  const ew = Math.max(20, w - 2 * iw);
  const eh = Math.max(20, h - 2 * iw - 42);
  edge(iw, iw, 1, 0, ew);
  edge(w - iw, iw, 0, 1, eh);
  edge(w - iw, iw + eh, -1, 0, ew);
  edge(iw, iw + eh, 0, -1, eh);
  parts.push('Z');

  return parts.join(' ');
}

export function StampCard({
  href,
  name,
  source,
  palette,
  background,
  foreground,
  fontFamily,
  className,
  onHover,
  onLeave,
}: {
  href: string;
  name: string;
  source: string;
  palette: string[];
  background: string;
  foreground: string;
  fontFamily: string;
  className?: string;
  onHover?: () => void;
  onLeave?: () => void;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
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
  const r = 7;
  const pitch = 24;
  const d = w > 60 && h > 60 ? perforationPath(w, h, r, pitch) : '';

  let hostname = source;
  try {
    hostname = new URL(source).hostname;
  } catch {
    /* keep raw */
  }

  return (
    <Link
      ref={ref}
      href={href}
      className={`stamp-card${className ? ` ${className}` : ''}`}
      data-stamp-bg={background}
      prefetch={false}
      onPointerEnter={onHover}
      onPointerLeave={onLeave}
    >
      {/* 齿孔 mask：以外缘齿孔裁切白色纸面 */}
      {d && (
        <svg aria-hidden="true" className="stamp-perforation" width="100%" height="100%" viewBox={`0 0 ${w} ${h}`}>
          <path d={d} fill="white" fillRule="evenodd" />
        </svg>
      )}
      {/* 中心色窗 */}
      <span className="stamp-window" style={{ background, color: foreground }}>
        <strong className="stamp-brand" style={{ fontFamily }}>
          {name}
        </strong>
        <span className="stamp-palette" aria-hidden="true">
          {palette.map((c, j) => (
            <i key={j} style={{ background: c }} />
          ))}
        </span>
      </span>
      {/* 底部信息条 */}
      <span className="stamp-caption">
        <b>{name}</b>
        <small>{hostname}</small>
      </span>
    </Link>
  );
}
