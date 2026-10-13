import type { Summary } from '@/lib/content-schema';
import type gsap from 'gsap';

/** Local illustration and motion data, kept separate from published content. */
export interface PosterArtwork {
  image: string;
  riv: string;
  bg: string;
  fg: string;
  path: string;
}

export interface BrandPoster extends PosterArtwork {
  id: number;
  slug: string;
  name: string;
  location: string;
  description: string;
  caption: string;
  system: Summary;
}

export interface PosterProps {
  poster: BrandPoster;
}

export interface PosterItemsProps {
  posterItems: BrandPoster[];
}

export interface PosterCardHandle {
  applyTiltEffect(event: Pick<MouseEvent, 'clientX' | 'clientY'>): void;
  stopTiltEffect(): void;
  enterIfInViewport(): void;
}

export interface CursorState {
  x: number | null;
  y: number | null;
  indications: string[];
}

export interface PageTransitionContext {
  createPageTransition(timeline: gsap.core.Timeline): void;
  navigate(href: string): Promise<void>;
}
