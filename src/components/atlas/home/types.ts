import type { BrandPoster, PosterProps } from '@/lib/atlas/types';
import type { TransitionLinkProps } from '@/components/atlas/transitions/TransitionLink';

// Extracted from HomePage.tsx; preserve the existing animation selectors and timing.

export interface ItemsProps {
  items: BrandPoster[];
}

export interface TitleTrackHandle {
  next(index: number): void;
  set(index: number): void;
  reset(): void;
}

export interface BackgroundHandle {
  blend(from: number, to: number): void;
  set(index: number): void;
}

export interface SlideHandle {
  setTrack(): void;
  drawTrack(direction: number): void;
  unrollTrack(): void;
  getWidth(): number | undefined;
  moveAlongPath(offset: number): void;
  parallax(): void;
}

export type SlideProps = Omit<TransitionLinkProps, 'href'> &
  PosterProps & {
    index: number;
    current: boolean;
    onPageTransitionStart?: () => void;
    onPageTransitionEnd?: () => void;
  };
