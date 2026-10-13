'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useCopy } from './interaction-provider';
import { useLocationSearch } from '@/hooks/use-location-search';
import Link from 'next/link';
import { CornerUpLeft } from 'lucide-react';
import { Icon } from './icon';
import type { Artifact, Summary } from '@/lib/content-schema';
export function DetailBack({ slug }: { slug: string }) {
  const query = useLocationSearch();
  const p = new URLSearchParams(query);
  p.set('focus', slug);
  const href = '/discover/?' + p;
  return (
    <Link href={href} className="detail-back" aria-label="返回规范库" prefetch={false}>
      <CornerUpLeft size={22} strokeWidth={1.6} aria-hidden="true" />
    </Link>
  );
}
export function Contents({ sections }: { sections: { id: string; title: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  const navUntil = useRef(0);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < navUntil.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-70px 0px -55% 0px', threshold: 0 },
    );
    sections.forEach((s) => {
      const node = document.getElementById(s.id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, [sections]);
  return (
    <nav className="contents" aria-label="规范章节">
      <div className="contents-sections">
        {sections.map((s) => (
          <a
            href={'#' + s.id}
            key={s.id}
            aria-current={active === s.id ? 'location' : undefined}
            onClick={() => {
              navUntil.current = Date.now() + 1000;
              setActive(s.id);
            }}
          >
            {s.title}
          </a>
        ))}
      </div>
      <a className="mobile-resource-link" href="#files">
        使用规范 ↓
      </a>
    </nav>
  );
}
export function Swatches({ colors }: { colors: { role: string; hex: string }[] }) {
  const copy = useCopy();
  return (
    <div className="swatches">
      {colors.map((c, i) => (
        <button
          className="swatch"
          key={i}
          onClick={() => copy(c.hex, '色值')}
          aria-label={`复制${c.role}色值 ${c.hex}`}
        >
          <span className="chip" style={{ background: c.hex }} />
          <span className="role">{c.role}</span>
          <span className="hex mono">
            {c.hex}
            <span className="copy-hint">复制</span>
          </span>
        </button>
      ))}
    </div>
  );
}
export function ComponentExamples({
  accent,
  text,
  radius,
  primaryCss,
}: {
  accent: string;
  text: string;
  radius: number;
  primaryCss: string | null;
}) {
  const copy = useCopy();
  const reduced = useReducedMotion();
  return (
    <div className="component-example">
      <motion.button
        whileHover={{ y: reduced ? 0 : -2 }}
        whileTap={{ scale: reduced ? 1 : 0.98 }}
        className="sample-button"
        style={{ background: accent, color: text, borderRadius: radius }}
        disabled={!primaryCss}
        title={primaryCss ? '复制完整 CSS，包含样式变量' : '未提供可复制的主按钮 CSS'}
        onClick={() => primaryCss && copy(primaryCss, '完整 CSS')}
      >
        主按钮
      </motion.button>
      <motion.button
        whileHover={{ y: reduced ? 0 : -2 }}
        whileTap={{ scale: reduced ? 1 : 0.98 }}
        className="sample-button secondary"
        style={{ borderRadius: radius }}
        onClick={() =>
          copy(
            `.button-secondary {\n  box-sizing: border-box;\n  height: 40px;\n  line-height: 20px;\n  padding: 0 18px;\n  background: transparent;\n  border: 1px solid #D8DADD;\n  border-radius: ${radius}px;\n}`,
            '次按钮样式',
          )
        }
      >
        次按钮
      </motion.button>
      <span>
        {primaryCss
          ? '主按钮复制完整 CSS；次按钮复制示例样式'
          : '未提供可复制的主按钮 CSS；次按钮可复制示例样式'}
      </span>
    </div>
  );
}
export type PreviewArtifact = Artifact & { html: string | null };
export function FilePanel({
  artifacts,
  bundleUrl,
}: {
  artifacts: PreviewArtifact[];
  bundleUrl: string;
}) {
  const [selected, setSelected] = useState(0);
  const [wrap, setWrap] = useState(true);
  const f = artifacts[selected];
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0;
  }, [selected]);
  const copy = useCopy();
  const reduced = useReducedMotion();
  return (
    <aside className="resource" id="files" aria-label="规范文件">
      <div className="resource-inner">
        <div className="file-tabs" role="tablist" aria-label="文件格式">
          {artifacts.map((a, i) => (
            <button
              id={`tab-${i}`}
              role="tab"
              aria-selected={i === selected}
              aria-controls="file-content"
              tabIndex={i === selected ? 0 : -1}
              key={a.path}
              onClick={() => setSelected(i)}
              onKeyDown={(e) => {
                if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
                  e.preventDefault();
                  const n =
                    e.key === 'Home'
                      ? 0
                      : e.key === 'End'
                        ? artifacts.length - 1
                        : (i + (e.key === 'ArrowRight' ? 1 : -1) + artifacts.length) %
                          artifacts.length;
                  setSelected(n);
                  document.getElementById(`tab-${n}`)?.focus();
                }
              }}
            >
              {a.title}
            </button>
          ))}
        </div>
        <div className="file-toolbar">
          <span className="file-name mono" title={f.path}>
            {f.path}
          </span>
          <div className="file-actions">
            {f.content !== null && (
              <>
                <button
                  className="file-action wrap-toggle"
                  aria-label="自动换行"
                  aria-pressed={wrap}
                  title={wrap ? '关闭自动换行' : '开启自动换行'}
                  onClick={() => setWrap(!wrap)}
                >
                  <Icon name="wrap" />
                </button>
                <button className="file-action" onClick={() => copy(f.content!, '文件内容')}>
                  <Icon name="copy" />
                  复制
                </button>
              </>
            )}
            <a
              className="file-action"
              href={f.url}
              download={f.path.split('/').at(-1)}
              aria-label={`下载 .${f.path.split('.').at(-1)}`}
            >
              <Icon name="download" />.{f.path.split('.').at(-1)}
            </a>
            <a className="file-action bundle-action" href={bundleUrl} download>
              <Icon name="download" />
              <span>完整规范</span>
              <span className="bundle-format">ZIP</span>
            </a>
          </div>
        </div>
        <div
          className={`file-body${wrap ? ' is-wrapped' : ''}`}
          ref={scroller}
          id="file-content"
          role="tabpanel"
          aria-labelledby={`tab-${selected}`}
          tabIndex={0}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={f.path}
              initial={{ opacity: 0, y: reduced ? 0 : 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.12 }}
            >
              {f.html ? (
                <div dangerouslySetInnerHTML={{ __html: f.html }} />
              ) : (
                <p className="binary-note">此文件可下载后查看。</p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="file-footer">
          <span>原始文件 · {f.media_type}</span>
          <span>
            {f.content !== null && `${f.content.split('\n').length} 行 · `}
            {f.byte_size.toLocaleString('en-US')} 字节
          </span>
        </div>
      </div>
    </aside>
  );
}
export function Related({ systems, slug }: { systems: Summary[]; slug: string }) {
  const search = useLocationSearch();
  const p = new URLSearchParams(search);
  const q = (p.get('q') ?? '').toLowerCase();
  const category = p.get('category') ?? '全部';
  const filtered = systems.filter(
    (s) =>
      (category === '全部' || s.category === category) &&
      [s.name, s.category, s.summary.description, ...s.summary.tags, ...s.summary.font_families]
        .join(' ')
        .toLowerCase()
        .includes(q),
  );
  const i = filtered.findIndex((s) => s.slug === slug);
  const prev = filtered[i - 1],
    next = filtered[i + 1];
  return (
    <nav className="related" aria-label="浏览其他规范">
      {prev ? (
        <a href={`/systems/${prev.slug}/${search}`}>
          <small>← 上一个</small>
          {prev.name}
        </a>
      ) : (
        <span />
      )}
      {next && (
        <a href={`/systems/${next.slug}/${search}`}>
          <small>下一个 →</small>
          {next.name}
        </a>
      )}
    </nav>
  );
}
export function SpacingSamples({ values }: { values: number[] }) {
  const copy = useCopy();
  return (
    <div className="spacing-proof">
      {values.map((n, i) => (
        <button key={i} aria-label={`复制间距 ${n}px`} onClick={() => copy(n + 'px', '间距')}>
          <i style={{ height: Math.min(n * 1.5, 120) }} />
          <span className="mono">{n} px</span>
        </button>
      ))}
    </div>
  );
}
export function EntryDocument({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.main
      className="document"
      // Keep server and first client render identical. MotionConfig suppresses
      // transform animations for reduced motion; the duration also becomes zero.
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.32 }}
    >
      {children}
    </motion.main>
  );
}
