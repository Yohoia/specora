'use client';
import type { PosterProps } from '@/lib/atlas/types';
// 源行号: mirror/_pretty/index-cc04d34b119f8e28.js:8-100 (module 3388)
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import SplitText from 'gsap/SplitText';
import clsx from 'clsx';
import { PosterCard } from '@/components/atlas/PosterCard';

gsap.registerPlugin(SplitText, useGSAP);

export function FlipIndex({
  poster: t,
  showTitles = true,
}: PosterProps & { showTitles?: boolean }) {
  const n = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (!showTitles) return;
      new SplitText('.gsap\\:name', { type: 'words,chars' });
    },
    { revertOnUpdate: true, scope: n, dependencies: [showTitles] },
  );
  return (
    <div
      ref={n}
      className={clsx(
        'fixed inset-0 z-5 pointer-events-none',
        'reference-home-stage reference-home-entry-stage',
      )}
    >
      {showTitles && (
        <div
          className={clsx(
            'absolute inset-0 reference-home-titles',
            'flex flex-col justify-between text-center',
            'pt-28 pb-14',
            'lg:pt-20 lg:pb-8',
            'pointer-events-none',
          )}
        >
          <div className={clsx('flex flex-nowrap', 'gsap:line')}>
            <div
              className={clsx('ml-title whitespace-nowrap preview w-full flex-none')}
              style={{ color: t.fg }}
            >
              <span
                className={clsx('inline-block', 'gsap:name', 'gsap:title/destination')}
                data-flip-id={`${t.slug}:name1`}
              >
                {t.name.split('\n')[0]}
              </span>
            </div>
          </div>
          <div>
            <div className="flex flex-row-reverse flex-nowrap">
              <div
                className={clsx('ml-title whitespace-nowrap preview w-full flex-none')}
                style={{ color: t.fg }}
              >
                <span
                  className={clsx('inline-block', 'gsap:name', 'gsap:title/destination')}
                  data-flip-id={`${t.slug}:name2`}
                >
                  {t.name.split('\n')[1]}
                </span>
              </div>
            </div>
            <div className="flex">
              <div className={clsx('ml-body leading-tight w-full flex-none', 'max-lg:mt-2')}>
                <span
                  className={clsx('inline-flex flex-col', 'lg:flex-row', 'gsap:title/destination')}
                  data-flip-id={`${t.slug}:body`}
                >
                  <span>{t.location}</span> <span className="max-lg:hidden"> - </span>{' '}
                  <span>{t.caption}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
      <div
        className={clsx(
          'flex items-center justify-center',
          'relative h-full reference-home-posters',
          'left-[10vw] w-[80vw]',
          'lg:-left-[10vw] lg:w-[120vw]',
        )}
      >
        <div
          className={clsx(
            'block relative z-1 flex-none w-2/3',
            'lg:p-28 lg:w-1/3',
            'xl:p-[14vh]',
            'gsap:slide',
          )}
        >
          <PosterCard poster={t} flipEnabled flipType="destination" priority />
        </div>
      </div>
    </div>
  );
}
