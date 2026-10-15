'use client';

import type { PosterProps } from '@/lib/atlas/types';
import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import SplitText from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import clsx from 'clsx';
import { useLenis } from 'lenis/react';
import { PosterCard } from '@/components/atlas/shared/PosterCard';
import { usePreviousPath } from '@/lib/atlas/store';
import { useCursor } from '@/components/atlas/shell/CursorProvider';
import { FlipHero } from '@/components/atlas/shared/FlipHero';
import { PathShape, pathSteps } from '@/components/atlas/shared/PathShape';
import { SourceSiteLink } from '@/components/atlas/shared/SourceSiteLink';

// Extracted from BrandDetailPage.tsx; preserve the existing animation selectors and timing.
gsap.registerPlugin(Flip, useGSAP);

/* ===== P: EntryOverlay（源 L704-870） ===== */
export function EntryOverlay({ poster: t }: PosterProps) {
  const n = useRef<HTMLElement>(null);
  const i = useLenis();
  const { previousPath: previous } = usePreviousPath();
  const [r] = useState(previous);
  const { setCursor: o } = useCursor();
  // Original slug chunk P/u: lines 745–927; source intro completion and visibility protocol.
  useGSAP(
    () => {
      if (r) {
        gsap.timeline().add(() => {
          o({ indications: ['Scroll'] });
          window.dispatchEvent(new Event('menu-enter'));
        }, '+=0.36');
        return;
      }
      gsap
        .matchMedia()
        .add({ isDesktop: '(min-width: 1024px)', isMobile: '(max-width: 1023px)' }, (media) => {
          const desktop = media.conditions!.isDesktop;
          const tl = gsap.timeline();
          tl.add(() => {
            window.scrollTo(0, 0);
            i?.stop();
          });
          tl.set(document.documentElement, { overflow: 'clip' });
          tl.set('.gsap\\:hidden', { autoAlpha: 1 });
          tl.from(
            '.gsap\\:mountain',
            { yPercent: 100, duration: 1, ease: 'power4.out' },
            'start+=0.76',
          );
          const path = gsap.timeline();
          path
            .set('.gsap\\:path', { attr: { d: pathSteps.step1.unfilled } })
            .to(
              '.gsap\\:path',
              { duration: 0.8, ease: 'power4.in', attr: { d: pathSteps.step1.inBetween.curve1 } },
              0,
            )
            .to('.gsap\\:path', {
              duration: 0.3,
              ease: 'power1',
              attr: { d: pathSteps.step1.filled },
            })
            .set('.gsap\\:path', { attr: { d: pathSteps.step2.filled } })
            .set('.gsap\\:view', { backgroundColor: t.bg })
            .add(() => {
              window.dispatchEvent(new Event('menu-enter'));
            })
            .to('.gsap\\:path', {
              duration: 0.2,
              ease: 'sine.in',
              attr: { d: pathSteps.step2.inBetween.curve1 },
            })
            .to('.gsap\\:path', {
              duration: 1,
              ease: 'power4',
              attr: { d: pathSteps.step2.unfilled },
            });
          tl.add(path, 'start');
          gsap.utils.toArray<Element>('.gsap\\:name', n.current).forEach((el) => {
            const split = new SplitText(el, { type: 'words,chars' });
            const count = split.chars.length;
            tl.fromTo(
              split.chars,
              {
                willChange: 'transform',
                y: (index) =>
                  (count / 2 -
                    (index < Math.ceil(count / 2)
                      ? index
                      : Math.ceil(count / 2) - Math.abs(Math.floor(count / 2) - index) - 1) +
                    6) *
                  (desktop ? 60 : 20),
              },
              {
                ease: 'power4.out',
                duration: 1.2,
                y: 0,
                autoAlpha: 1,
                stagger: { amount: 0.06, from: 'center' },
              },
              'start+=0.76',
            );
          });
          tl.fromTo(
            '.gsap\\:cover',
            { y: 500, rotate: -28 },
            { y: desktop ? 220 : 120, rotate: -14, duration: 1.2, ease: 'power4.out' },
            'start+=1',
          );
          tl.fromTo(
            '.gsap\\:text',
            { stagger: 0.1, duration: 1, y: 80, autoAlpha: 0, ease: 'power4.out' },
            { y: desktop ? -24 : 12, autoAlpha: 1 },
            'start+=1',
          );
          tl.add(() => {
            const flip = gsap.timeline();
            const types = ['poster', 'title', 'frame', 'stamp', 'shadow'];
            const states = types.map((type) =>
              Flip.getState(
                gsap.utils.toArray<Element>(
                  `.gsap\\:${type}\\/source, .gsap\\:${type}\\/destination`,
                  n.current,
                ),
              ),
            );
            types.forEach((type) =>
              gsap.utils
                .toArray<Element>(
                  `.gsap\\:${type}\\/source, .gsap\\:${type}\\/destination`,
                  n.current,
                )
                .forEach((el) => el.classList.add('active')),
            );
            flip.add(
              Flip.from(states[0], {
                scale: false,
                duration: 2.02,
                stagger: 0.064,
                toggleClass: 'flipping',
                ease: 'expo.inOut',
              }),
              'start',
            );
            flip.add(
              Flip.from(states[1], {
                absolute: true,
                scale: true,
                fade: true,
                duration: 2.164,
                stagger: 0.032,
                toggleClass: 'flipping',
                ease: 'expo.inOut',
              }),
              'start',
            );
            [2, 3, 4].forEach((index) =>
              flip.add(
                Flip.from(states[index], {
                  scale: true,
                  simple: false,
                  duration: index === 4 ? 2.064 : 2,
                  toggleClass: 'flipping',
                  ease: 'expo.inOut',
                }),
                'start',
              ),
            );
            flip.to(
              '.gsap\\:stamp\\/destination g',
              { y: (index) => (index % 2 === 0 ? -1 : 1) * 180, duration: 1, ease: 'expo.inOut' },
              'start',
            );
            flip.set(document.documentElement, { overflow: 'auto' });
            flip.add(() => {
              gsap.set(n.current, { display: 'none' });
            });
          });
          tl.add(() => o({ indications: ['Scroll'] }), '+=2');
          tl.add(() => i?.start());
        });
    },
    { scope: n, dependencies: [i], revertOnUpdate: true },
  );
  return (
    <aside
      ref={n}
      id="poster-enter"
      className={clsx('fixed inset-0 z-5 overflow-hidden pointer-events-none grid', { hidden: r })}
      style={{ backgroundColor: t.fg }}
    >
      <PathShape
        className="ml-curve col-start-1 col-end-2 row-start-1 row-end-2"
        style={{ fill: t.bg }}
      />
      <div className="relative col-start-1 col-end-2 row-start-1 row-end-2 grid place-items-center h-dvh gsap:view">
        <div className="absolute inset-0 flex items-center justify-center text-center gsap:mountain gsap:hidden">
          <div className="group/next">
            <div className="relative">
              <div
                style={{ color: t.fg }}
                className="relative z-1 ml-title preview flex flex-col items-center justify-center"
              >
                {t.name.split('\n').map((name, index) => (
                  <span
                    key={index}
                    className="inline-block whitespace-nowrap gsap:name gsap:title/source"
                    data-flip-id={`${t.slug}:name${index + 1}`}
                  >
                    {name}
                  </span>
                ))}
              </div>
              <div className="gsap:text inline-block relative z-1">
                <p
                  className="inline-flex flex-col ml-body leading-tight lg:flex-row gsap:title/source"
                  data-flip-id={`${t.slug}:body`}
                >
                  <SourceSiteLink poster={t} interactive={false} />
                </p>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 z-5 mx-auto max-w-xs lg:max-w-md gsap:postcard">
              <PosterCard poster={t} />
            </div>
          </div>
        </div>
      </div>
      <FlipHero poster={t} />
    </aside>
  );
}
