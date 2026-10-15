'use client';

import { forwardRef, useRef, useImperativeHandle } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import SplitText from 'gsap/SplitText';
import clsx from 'clsx';
import { useGsapTicker } from '@/hooks/atlas/use-gsap-ticker';
import { useViewportSize } from '@/hooks/atlas/use-viewport-size';
import { lerp } from '@/lib/atlas/utils';
import type { TitleTrackHandle, ItemsProps } from './types';

// Extracted from HomePage.tsx; preserve the existing animation selectors and timing.
gsap.registerPlugin(SplitText, useGSAP);

/* ===== T: 标题横幅（源 L437-520） ===== */
export const TitleTrack = forwardRef<TitleTrackHandle, ItemsProps & { exiting?: boolean }>(
  function TitleTrack(e, t) {
    const { items: n, exiting = false } = e;
    const s = useRef<HTMLDivElement>(null);
    const r = useRef(0);
    const i = useRef(0);
    const { width: o } = useViewportSize();
    useImperativeHandle(
      t,
      () => ({
        next: (e: number) => {
          r.current = window.innerWidth * e;
        },
        set: (e: number) => {
          r.current = window.innerWidth * e;
          i.current = r.current;
        },
        reset: () => {
          r.current = -1 * window.innerWidth * n.length - 1;
          i.current = r.current;
        },
      }),
      [n.length],
    );
    useGSAP(
      () => {
        new SplitText('.gsap\\:name', { type: 'chars' });
      },
      { scope: s, revertOnUpdate: true },
    );
    useGsapTicker((e, t) => {
      if (exiting) return;
      i.current = lerp(i.current, r.current, 0.06 * t * ((o ?? 0) > 1024 ? 0.072 : 0.1));
      gsap.context(() => {
        const e = gsap.utils.unitize((e: number) =>
          Math.round(e % (window.innerWidth * n.length + 2)),
        );
        gsap.set('.gsap\\:line', {
          x: (e) => (e % 2 ? -1 * i.current : i.current),
          modifiers: { x: e },
        });
      }, [s]);
    });
    return (
      <div
        ref={s}
        className={clsx(
          'fixed inset-0 z-0 reference-home-titles',
          'flex flex-col justify-between text-center',
          'pt-28 pb-14',
          'lg:pt-20 lg:pb-8',
          'pointer-events-none',
        )}
      >
        <div className={clsx('flex flex-nowrap', 'gsap:line')}>
          {[...n, n[0]].map((e, t) => (
            <div
              key={t}
              className={clsx('ml-title whitespace-nowrap preview w-full flex-none')}
              style={{ color: e.fg }}
              data-current={t + 1}
            >
              <span
                className={clsx('inline-block', 'gsap:name', 'gsap:title/source')}
                data-flip-id={`${e.slug}:name1`}
              >
                {e.name.split('\n')[0]}
              </span>
            </div>
          ))}
        </div>
        <div>
          <div className={clsx('flex flex-row-reverse flex-nowrap', 'gsap:line')}>
            {[...n, n[0]].map((e, t) => (
              <div
                key={t}
                className={clsx('ml-title whitespace-nowrap preview w-full flex-none')}
                style={{ color: e.fg }}
                data-current={t + 1}
              >
                <span
                  className={clsx('inline-block', 'gsap:name', 'gsap:title/source')}
                  data-flip-id={`${e.slug}:name2`}
                >
                  {e.name.split('\n')[1]}
                </span>
              </div>
            ))}
          </div>
          <div className={clsx('flex', 'gsap:line')}>
            {[...n, n[0]].map((e, t) => (
              <div
                key={t}
                className={clsx('ml-body leading-tight w-full flex-none', 'max-lg:mt-2')}
                data-current={t + 1}
              >
                <span
                  className={clsx('inline-flex flex-col', 'lg:flex-row', 'gsap:title/source')}
                  data-flip-id={`${e.slug}:body`}
                >
                  <span>{e.location}</span> <span className="max-lg:hidden"> - </span>{' '}
                  <span>{e.caption}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  },
);
