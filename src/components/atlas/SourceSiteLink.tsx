import type { PosterProps } from '@/lib/atlas/types';
import { SquareArrowUpRight } from 'lucide-react';
import clsx from 'clsx';

export function SourceSiteLink({
  poster,
  interactive = true,
  className,
}: PosterProps & { interactive?: boolean; className?: string }) {
  const url = poster.system?.source_url;
  if (!url) return null;
  const content = (
    <>
      <span>{url}</span>
      <SquareArrowUpRight size={22} strokeWidth={2} aria-hidden="true" />
    </>
  );
  const classes = clsx('reference-source-site', className);
  if (!interactive) return <span className={classes}>{content}</span>;
  return (
    <a
      className={classes}
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`访问 ${poster.system.name} 原网站（新标签页）`}
    >
      {content}
    </a>
  );
}
