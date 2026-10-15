'use client';

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Copy, Download } from 'lucide-react';
import { useCopy } from '@/components/providers/InteractionProvider';
import styles from './SpecReferenceWorkspace.module.css';

export type SpecFile = {
  id: string;
  label: string;
  filename: string;
  mimeType: string;
  compact?: { content: string; html: string };
  extended: { content: string; html: string };
  sourceUrl?: string;
  compactSourceUrl?: string;
  compactFilename?: string;
};

type FileVariant = 'compact' | 'extended';

export function SpecReferenceWorkspace({
  children,
  files,
}: {
  children: ReactNode;
  files: SpecFile[];
}) {
  const [selectedId, setSelectedId] = useState(files[0]?.id ?? '');
  const [variant, setVariant] = useState<FileVariant>('extended');
  const [mobileView, setMobileView] = useState<'preview' | 'file'>('preview');
  const desktopTabs = useRef<(HTMLButtonElement | null)[]>([]);
  const mobileTabs = useRef<(HTMLButtonElement | null)[]>([]);
  const copy = useCopy();
  const id = useId();
  const previewId = `${id}-preview`;
  const codeId = `${id}-code`;
  const selected = files.find((file) => file.id === selectedId) ?? files[0];
  const activeVariant = selected?.compact ? variant : 'extended';
  const current = selected?.[activeVariant];
  const selectedSourceUrl =
    activeVariant === 'extended' ? selected?.sourceUrl : selected?.compactSourceUrl;
  const selectedFilename =
    activeVariant === 'compact'
      ? (selected?.compactFilename ?? selected?.filename)
      : selected?.filename;

  const selectFile = (file: SpecFile) => {
    setSelectedId(file.id);
    setMobileView('file');
  };

  const onTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
    mobile: boolean,
  ) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const total = files.length + (mobile ? 1 : 0);
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? total - 1
          : (index + (event.key === 'ArrowRight' ? 1 : -1) + total) % total;
    if (mobile) {
      if (next === 0) setMobileView('preview');
      else selectFile(files[next - 1]);
      mobileTabs.current[next]?.focus();
    } else {
      selectFile(files[next]);
      desktopTabs.current[next]?.focus();
    }
  };

  const download = () => {
    if (!selected || !current) return;
    const link = document.createElement('a');
    const url = selectedSourceUrl
      ? selectedSourceUrl
      : URL.createObjectURL(new Blob([current.content], { type: selected.mimeType }));
    link.href = url;
    link.download = selectedFilename!;
    document.body.append(link);
    link.click();
    link.remove();
    if (!selectedSourceUrl) window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className={styles.workspace} data-mobile-view={mobileView}>
      <nav className={styles.mobileTabs} role="tablist" aria-label="规范预览和文件">
        <button
          ref={(element) => {
            mobileTabs.current[0] = element;
          }}
          type="button"
          role="tab"
          aria-controls={previewId}
          aria-selected={mobileView === 'preview'}
          tabIndex={mobileView === 'preview' ? 0 : -1}
          onClick={() => setMobileView('preview')}
          onKeyDown={(event) => onTabKeyDown(event, 0, true)}
        >
          Preview
        </button>
        {files.map((file, index) => (
          <button
            key={file.id}
            ref={(element) => {
              mobileTabs.current[index + 1] = element;
            }}
            type="button"
            role="tab"
            aria-controls={codeId}
            aria-selected={mobileView === 'file' && selected?.id === file.id}
            tabIndex={mobileView === 'file' && selected?.id === file.id ? 0 : -1}
            onClick={() => selectFile(file)}
            onKeyDown={(event) => onTabKeyDown(event, index + 1, true)}
          >
            {file.label}
          </button>
        ))}
      </nav>
      <div className={styles.columns}>
        <div id={previewId} className={styles.preview} role="tabpanel" aria-label="设计规范预览">
          {children}
        </div>
        <aside className={styles.filePane} aria-label="规范文件">
          <div className={styles.desktopTabs} role="tablist" aria-label="文件格式">
            {files.map((file, index) => (
              <button
                key={file.id}
                ref={(element) => {
                  desktopTabs.current[index] = element;
                }}
                type="button"
                role="tab"
                aria-controls={codeId}
                aria-selected={selected?.id === file.id}
                tabIndex={selected?.id === file.id ? 0 : -1}
                onClick={() => selectFile(file)}
                onKeyDown={(event) => onTabKeyDown(event, index, false)}
              >
                {file.label}
              </button>
            ))}
          </div>
          <div className={styles.toolbar}>
            {selected?.compact ? (
              <div className={styles.variants} role="group" aria-label="文件详略">
                <button
                  type="button"
                  className={variant === 'compact' ? styles.activeVariant : undefined}
                  aria-pressed={variant === 'compact'}
                  onClick={() => setVariant('compact')}
                >
                  Compact
                </button>
                <button
                  type="button"
                  className={variant === 'extended' ? styles.activeVariant : undefined}
                  aria-pressed={variant === 'extended'}
                  onClick={() => setVariant('extended')}
                >
                  Extended
                </button>
              </div>
            ) : (
              <span />
            )}
            <div className={styles.actions}>
              <button
                type="button"
                title="复制当前文件"
                disabled={!current}
                onClick={() => current && copy(current.content, '文件内容')}
              >
                <Copy size={14} strokeWidth={1.8} aria-hidden="true" />
                Copy
              </button>
              <button type="button" title="下载当前文件" disabled={!current} onClick={download}>
                <Download size={14} strokeWidth={1.8} aria-hidden="true" />
                Download
              </button>
            </div>
          </div>
          <div
            id={codeId}
            className={styles.codeBody}
            role="tabpanel"
            aria-label={selected ? `${selectedFilename} 文件内容` : '文件内容'}
            tabIndex={0}
          >
            {current ? (
              <div dangerouslySetInnerHTML={{ __html: current.html }} />
            ) : (
              <p className={styles.empty}>暂无可预览的规范文件。</p>
            )}
          </div>
          {selected && (
            <div className={styles.fileMeta}>
              <span title={selectedFilename}>{selectedFilename}</span>
              <span>
                {selectedSourceUrl ? '原始文件' : '根据此品牌的规范数据生成'}
                {' · '}
                {current?.content.split('\n').length ?? 0} 行
              </span>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
