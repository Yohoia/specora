'use client';
import type { PosterProps } from '@/lib/atlas/types';
// 源行号: mirror/_pretty/189.8f05dc19544759bd.js:4-92 (module 8189, chunk 413 内同字节)
import { forwardRef, useRef, useCallback } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import SplitText from 'gsap/SplitText';
import clsx from 'clsx';
import { Shadow } from './Shadow';
import { Stamp } from './Stamp';
import { Frame } from './Frame';
import { SourceSiteLink } from './SourceSiteLink';

gsap.registerPlugin(SplitText, useGSAP);

export const FlipHero = forwardRef<HTMLElement, PosterProps & { className?: string }>(
  function FlipHero(e, t) {
    const { poster: a, className } = e;
    const root = useRef<HTMLElement>(null);
    const attach = useCallback(
      (node: HTMLElement | null) => {
        root.current = node;
        if (typeof t === 'function') t(node);
        else if (t) t.current = node;
      },
      [t],
    );
    useGSAP(
      () => {
        new SplitText('.gsap\\:name', { type: 'words,chars' });
      },
      { scope: root, dependencies: [a.slug], revertOnUpdate: true },
    );
    return (
      // Replace the split DOM on brand changes so cleanup restores only detached old titles.
      <aside
        key={a.slug}
        ref={attach}
        tabIndex={-1}
        aria-hidden="true"
        className={clsx('pointer-events-none', className)}
      >
        <Shadow
          className={clsx('fixed z-1 top-4 left-8 w-[110%]', 'gsap:shadow/destination')}
          data-flip-id={`${a.slug}:shadow`}
        />
        <div
          className={clsx(
            'fixed top-0 left-0 right-0 z-5',
            'h-lvh',
            'lg:aspect-square lg:h-auto',
            'gsap:poster/destination',
          )}
          style={{ backgroundColor: a.bg }}
          data-flip-id={`${a.slug}:poster`}
        >
          <Image
            fill
            loading="eager"
            fetchPriority="low"
            src={a.image}
            alt={a.name}
            className="object-cover z-1"
          />
        </div>
        <Frame
          className={clsx(
            'fixed inset-0 z-1 object-cover',
            'max-lg:-top-[10vh] max-lg:w-[160vw] max-lg:-left-[30vw]',
            'lg:scale-[1.2]',
            'gsap:frame/destination',
          )}
          data-flip-id={`${a.slug}:frame`}
        />
        <Stamp
          poster={a}
          className={clsx('fixed -inset-0 z-5', 'overflow-hidden', 'gsap:stamp/destination', {
            'text-[#5D8BBA]': '#5D8BBA' === a.bg,
          })}
          data-flip-id={`${a.slug}:stamp`}
        />
        <div
          className={clsx('fixed top-20 left-0 right-0 z-5', 'text-center reference-flip-titles')}
        >
          <div
            className={clsx('ml-title', 'flex flex-col items-center justify-center mb-2')}
            style={{ color: a.fg }}
          >
            <span
              data-flip-id={`${a.slug}:name1`}
              className={clsx('block whitespace-nowrap', 'gsap:name', 'gsap:title/destination')}
            >
              {a.name.split('\n')[0]}
            </span>
            <span
              data-flip-id={`${a.slug}:name2`}
              className={clsx('block whitespace-nowrap', 'gsap:name', 'gsap:title/destination')}
            >
              {a.name.split('\n')[1]}
            </span>
          </div>
          <p
            className={clsx(
              'inline-flex flex-col',
              'ml-body leading-tight',
              'lg:flex-row',
              'gsap:location',
              'gsap:title/destination',
            )}
            data-flip-id={`${a.slug}:body`}
          >
            <SourceSiteLink poster={a} interactive={false} />
          </p>
        </div>
      </aside>
    );
  },
);
