'use client';
import type { PosterProps } from '@/lib/atlas/types';
import { useRef } from 'react';
import Link from '@/components/atlas/transitions/TransitionLink';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitText from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import clsx from 'clsx';
import { useLenis } from 'lenis/react';
import { PosterCard } from '@/components/atlas/shared/PosterCard';
import { usePageTransition } from '@/components/atlas/transitions/PageTransition';
import { CaveDivider } from '@/components/atlas/shared/Dividers';
import { FlipHero } from '@/components/atlas/shared/FlipHero';
import { SourceSiteLink } from '@/components/atlas/shared/SourceSiteLink';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP, Flip);

/* ===== V: NextPoster（源 L493-700） ===== */
export function NextBrand({ poster: poster }: PosterProps) {
  const root = useRef<HTMLElement>(null);
  const onNext = useRef<(() => void) | null>(null);
  const exiting = useRef(false);
  const lenis = useLenis();
  const { createPageTransition: createPageTransition } = usePageTransition();
  useGSAP(
    () => {
      gsap.matchMedia().add(
        {
          isDesktop: '(min-width: 1024px)',
          isMobile: '(max-width: 1023px)',
        },
        (e) => {
          let prepareExit: (() => void) | null = null;
          gsap.fromTo(
            '.gsap\\:cover',
            { y: 400 },
            {
              scrollTrigger: {
                id: 'next-poster-image',
                trigger: '.gsap\\:postcard',
                scrub: true,
                start: 'top bottom',
                end: 'center center',
              },
              y: e.conditions?.isDesktop ? 80 : -120,
              rotate: e.conditions?.isDesktop ? -26 : -18,
              ease: 'none',
            },
          );
          // The preview scrolls into view; the fixed Flip destination belongs
          // exclusively to the click transition and must never inherit its scrub.
          gsap.utils
            .toArray<Element>('.gsap\\:name.gsap\\:title\\/source', root.current)
            .forEach((t) => {
              const a = new SplitText(t, { type: 'chars' });
              const i = a.chars.length;
              gsap.fromTo(
                a.chars,
                {
                  'will-change': 'transform',
                  y: (e) =>
                    (i / 2 -
                      (e < Math.ceil(i / 2)
                        ? e
                        : Math.ceil(i / 2) - Math.abs(Math.floor(i / 2) - e) - 1) +
                      6) *
                    20 /* The original numeric-index lookup always selected 20. */,
                },
                {
                  scrollTrigger: {
                    id: 'next-poster-name',
                    trigger: root.current,
                    start: 'top bottom',
                    end: 'top center',
                    scrub: 1,
                  },
                  ease: 'none',
                  y: 0,
                  autoAlpha: 1,
                  stagger: { amount: 0.06, from: 'center' },
                },
              );
            });
          prepareExit = function onCtaClick() {
            // Preserve the visible preview while Flip measures it, including
            // clicks made before the scroll scrub has finished catching up.
            ScrollTrigger.getAll().forEach((trigger) => {
              if (trigger.trigger && root.current!.contains(trigger.trigger))
                trigger.disable(false);
            });
            const a = document.querySelector('meta[name="theme-color"]');
            gsap.set(document.body, { overflow: 'clip' });
            const i = gsap.timeline({
              paused: true,
              delay: e.conditions?.isDesktop ? 0.4 : 0,
            });
            i.add(() => {
              const types = ['poster', 'title', 'frame', 'stamp', 'shadow'];
              const states = types.map((type) =>
                Flip.getState(
                  gsap.utils.toArray<Element>(
                    `.gsap\\:${type}\\/source, .gsap\\:${type}\\/destination`,
                    root.current,
                  ),
                ),
              );
              gsap.utils
                .toArray<Element>(
                  '.gsap\\:poster\\/source, \n           .gsap\\:title\\/source,\n           .gsap\\:frame\\/source,\n           .gsap\\:stamp\\/source,\n           .gsap\\:shadow\\/source',
                  root.current,
                )
                .forEach((e) => e.classList.add('active'));
              gsap.utils
                .toArray<Element>(
                  '.gsap\\:poster\\/destination, \n           .gsap\\:title\\/destination, \n           .gsap\\:frame\\/destination,\n           .gsap\\:stamp\\/destination,\n           .gsap\\:shadow\\/destination',
                  root.current,
                )
                .forEach((e) => e.classList.add('active'));
              i.add(
                Flip.from(states[0], {
                  scale: false,
                  simple: false,
                  duration: 2,
                  toggleClass: 'flipping',
                  ease: 'expo.inOut',
                }),
                'start',
              );
              i.add(
                Flip.from(states[1], {
                  scale: true,
                  fade: true,
                  duration: 2,
                  toggleClass: 'flipping',
                  ease: 'expo.inOut',
                }),
                'start',
              );
              i.add(
                Flip.from(states[2], {
                  scale: true,
                  simple: false,
                  nested: true,
                  duration: 2,
                  toggleClass: 'flipping',
                  ease: 'expo.inOut',
                }),
                'start',
              );
              i.add(
                Flip.from(states[3], {
                  scale: true,
                  duration: 2,
                  toggleClass: 'flipping',
                  ease: 'expo.inOut',
                }),
                'start',
              );
              i.add(
                Flip.from(states[4], {
                  scale: true,
                  simple: false,
                  duration: 2,
                  toggleClass: 'flipping',
                  ease: 'expo.inOut',
                }),
                'start',
              );
            }, 'start');
            i.to(
              { color: a!.getAttribute('content') },
              {
                color: poster.bg,
                duration: 0.4,
                ease: 'none',
                onUpdate() {
                  a?.setAttribute('content', this.targets()[0].color);
                },
              },
              'start+=1',
            );
            i.to(
              '.gsap\\:cta',
              { autoAlpha: 0, y: -130, duration: 1.8, ease: 'expo.inOut' },
              'start',
            );
            i.to(
              '.gsap\\:stamp\\/destination g',
              {
                y: (e) => (e % 2 == 0 ? -1 : 1) * 180,
                autoAlpha: 0,
                duration: 1.86,
                ease: 'expo.inOut',
              },
              'start',
            );
            i.set(document.body, { overflow: 'auto' }, 'start+=2.1');
            createPageTransition(i);
          };
          onNext.current = prepareExit;
        },
      );
    },
    { scope: root },
  );
  return (
    <section id="next-poster" ref={root} className="overflow-hidden">
      <Link
        href={`/systems/${poster.slug}`}
        onClick={() => {
          if (exiting.current) return;
          exiting.current = true;
          lenis?.stop();
          onNext.current?.();
        }}
        className="flex flex-col items-end relative h-svh gsap:mountain"
      >
        <div
          className={clsx('absolute inset-0 z-0 translate-y-28 lg:translate-y-56', 'gsap:bg')}
          style={{ backgroundColor: poster.bg }}
        />
        <CaveDivider
          className={clsx('absolute top-0 -left-24 w-[calc(100%+6rem)] z-1', 'gsap:cave')}
          style={{ color: poster.bg }}
        />
        <div
          className={clsx(
            'absolute inset-0 z-1 flex items-center justify-center text-center',
            'max-lg:pb-40 lg:pt-20',
          )}
          style={{ color: poster.fg }}
        >
          <div style={{ backgroundColor: poster.bg }}>
            <div className="relative">
              <h2
                className={clsx(
                  'relative z-1 ml-title preview',
                  'flex flex-col items-center justify-center mb-2',
                )}
              >
                <span
                  className={clsx(
                    'inline-block whitespace-nowrap',
                    'gsap:name',
                    'gsap:title/source',
                  )}
                  data-flip-id={`${poster.slug}:name1`}
                >
                  {poster.name.split('\n')[0]}
                </span>
                <span
                  className={clsx(
                    'inline-block whitespace-nowrap',
                    'gsap:name',
                    'gsap:title/source',
                  )}
                  data-flip-id={`${poster.slug}:name2`}
                >
                  {poster.name.split('\n')[1]}
                </span>
              </h2>
              <div className={clsx('gsap:text', 'inline-block relative z-1')}>
                <p
                  className={clsx(
                    'inline-flex flex-col',
                    'ml-body leading-tight',
                    'lg:flex-row',
                    'gsap:title/source',
                  )}
                  data-flip-id={`${poster.slug}:body`}
                >
                  <SourceSiteLink poster={poster} interactive={false} />
                </p>
              </div>
            </div>
            <span
              className={clsx('cursor active mix-blend-screen isolate mt-6 lg:hidden', 'gsap:cta')}
            >
              <span>查看下一个品牌</span>
            </span>
          </div>
        </div>
        <div
          className={clsx(
            'relative w-full mt-auto mx-auto',
            'z-5',
            'max-w-xs lg:max-w-sm',
            'gsap:postcard',
          )}
        >
          {/* Keep this source planar: perspective tilt cannot match the fixed Flip image. */}
          <PosterCard poster={poster} tiltEffect={false} />
        </div>
      </Link>
      <FlipHero poster={poster} />
    </section>
  );
}
