'use client';
import type { PosterProps } from '@/lib/atlas/types';
import { useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import SplitText from 'gsap/SplitText';
import clsx from 'clsx';
import { usePreviousPath } from '@/lib/atlas/store';
import { useCursor } from '@/components/atlas/shell/CursorProvider';
import { FlipIndex } from '@/components/atlas/shared/FlipIndex';
import { Shadow } from '@/components/atlas/shared/Shadow';
import { Stamp } from '@/components/atlas/shared/Stamp';
import { Frame } from '@/components/atlas/shared/Frame';
import { HeroMountains } from '@/components/atlas/shared/HeroMountains';

gsap.registerPlugin(Flip, SplitText);

/* ===== b: 入场 Hero（源 L183-420） ===== */
export function EntryHero({ poster: poster }: PosterProps) {
  const root = useRef<HTMLElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const { previousPath: previousPath } = usePreviousPath();
  const { setCursor: setCursor } = useCursor();
  const [hidden, setHidden] = useState(!!previousPath);

  if (hidden) return null;
  return (
    <aside ref={root} id="home-enter">
      <Shadow
        fill="none"
        className={clsx('fixed z-1 top-4 left-8 w-[110%]', 'gsap:shadow/source')}
        data-flip-id={`${poster.slug}:shadow`}
      />
      <div
        className={clsx(
          'fixed top-0 left-0 right-0 z-5',
          'h-lvh',
          'lg:aspect-square lg:h-auto',
          'gsap:poster/source',
        )}
        style={{ backgroundColor: poster.bg }}
        data-flip-id={`${poster.slug}:poster`}
      >
        <Image
          priority
          fill
          src={poster.image}
          alt={poster.name}
          className={clsx('object-cover z-1', 'gsap:img')}
          onLoad={function onImageLoad() {
            if (previousPath) return;
            const e = gsap.timeline({ delay: 1 });
            gsap.context(() => {
              const e = gsap.timeline();
              gsap.to('.gsap\\:backdrop', {
                delay: 0.18,
                autoAlpha: 0.3,
                duration: 1.46,
                ease: 'none',
              });
              gsap.from('.gsap\\:img', { scale: 1.18, duration: 10, ease: 'expo' });
              const t = new SplitText('.gsap\\:description', {
                type: 'lines',
                linesClass: 'overflow-hidden',
              }).lines.map((e) => new SplitText(e, { type: 'lines' }).lines);
              e.set('.gsap\\:description', { autoAlpha: 1 });
              e.from(
                t,
                {
                  willChange: 'transform',
                  yPercent: 100,
                  ease: 'expo.out',
                  duration: 2,
                  stagger: 0.089,
                },
                2.6,
              );
            }, root);
            gsap.context(() => {
              gsap.matchMedia().add(
                {
                  isDesktop: '(min-width: 1024px)',
                  isMobile: '(max-width: 1023px)',
                },
                (t) => {
                  const a = t.conditions?.isDesktop;
                  e.set(intro.current, { autoAlpha: 1, scale: a ? 0.72 : 0.96 });
                  new SplitText('.gsap\\:footer', { type: 'chars' });
                  const r = gsap.utils.toArray<HTMLElement>('.gsap\\:name', intro.current);
                  e.from(
                    '.gsap\\:moutains path',
                    { yPercent: 100, ease: 'expo.out', duration: 1, stagger: 0.089 },
                    0,
                  );
                  e.to(
                    '.gsap\\:moutains',
                    {
                      scale: 0.8,
                      yPercent: () => -r?.[0]?.offsetHeight - (a ? 125 : 250),
                      ease: 'expo.out',
                      duration: 1.89,
                    },
                    'start-=0.42',
                  );
                  r.forEach((t, n) => {
                    const a = new SplitText(t, { type: 'chars', charsClass: 'gsap:chars' });
                    e.from(
                      a.chars,
                      {
                        'will-change': 'transform',
                        ease: 'expo.out',
                        duration: 1.6,
                        yPercent: 100,
                        stagger: { amount: 0.076, from: 'center' },
                      },
                      `start-=${0.42 - 0.16 * (n + 1)}`,
                    );
                  });
                  e.from(
                    '.gsap\\:text',
                    { yPercent: 100, ease: 'expo.out', duration: 1.4, stagger: 0.08 },
                    'start+=0.24',
                  );
                },
              );
            }, intro);
            e.add(() => {
              gsap.context(() => {
                gsap.to('.gsap\\:moutains, .gsap\\:text, .gsap\\:chars, .gsap\\:description', {
                  autoAlpha: 0,
                  duration: 0.68,
                });
                gsap.to('.gsap\\:backdrop', { autoAlpha: 0, duration: 1.86, ease: 'expo.inOut' });
              }, root.current!);
              (function stampFlip() {
                if (previousPath) return;
                const e = gsap.timeline({ delay: 0.28 });
                e.set('.gsap\\:stamp\\/destination g', {
                  y: (e) => (e % 2 == 0 ? -1 : 1) * 180,
                  autoAlpha: 1,
                });
                e.set("[data-current='1'].gsap\\:slide", { autoAlpha: 0 });
                e.add(() => {
                  const t = Flip.getState(
                    gsap.utils.toArray<Element>(
                      '.gsap\\:poster\\/source, .gsap\\:poster\\/destination',
                      root.current,
                    ),
                  );
                  const a = Flip.getState(
                    gsap.utils.toArray<Element>(
                      '.gsap\\:frame\\/source, .gsap\\:frame\\/destination',
                      root.current,
                    ),
                  );
                  const s = Flip.getState(
                    gsap.utils.toArray<Element>(
                      '.gsap\\:stamp\\/source, .gsap\\:stamp\\/destination',
                      root.current,
                    ),
                  );
                  const r = Flip.getState(
                    gsap.utils.toArray<Element>(
                      '.gsap\\:shadow\\/source, .gsap\\:shadow\\/destination',
                      root.current,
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
                  const entranceLayers = [
                    Flip.from(t, {
                      absolute: true,
                      scale: false,
                      duration: 2.02,
                      stagger: 0.064,
                      toggleClass: 'flipping',
                      ease: 'expo.inOut',
                    }),
                    Flip.from(a, {
                      scale: true,
                      simple: false,
                      duration: 2,
                      toggleClass: 'flipping',
                      ease: 'expo.inOut',
                    }),
                    Flip.from(s, {
                      scale: true,
                      duration: 2,
                      toggleClass: 'flipping',
                      ease: 'expo.inOut',
                    }),
                    Flip.from(r, {
                      scale: true,
                      duration: 2.064,
                      toggleClass: 'flipping',
                      ease: 'expo.inOut',
                    }),
                  ];
                  entranceLayers.forEach((layer) => e.add(layer, 'start'));
                  // Hand over only after every Flip layer has restored its final geometry.
                  e.call(
                    () => {
                      gsap.set("[data-current='1'].gsap\\:slide", { autoAlpha: 1 });
                      setHidden(true);
                      setCursor({ indications: ['Drag'] });
                      window.dispatchEvent(new Event('menu-enter'));
                    },
                    [],
                    `start+=${Math.max(...entranceLayers.map((layer) => layer.totalDuration())) + 0.001}`,
                  );
                }, 'start');
                e.from(
                  [
                    "[data-current='0'].gsap\\:slide .gsap\\:cover",
                    "[data-current='2'].gsap\\:slide .gsap\\:cover",
                  ],
                  {
                    y: (e) => (e % 2 == 0 ? -1 : 1) * window.innerHeight,
                    duration: 2,
                    stagger: 0.064,
                    ease: 'expo.inOut',
                  },
                  'start+=0.08',
                );
                e.to(
                  "[data-current='0'] .gsap\\:mask",
                  { drawSVG: '100%', duration: 4, ease: 'expo.inOut' },
                  'start+=0.08',
                );
                e.play();
              })();
            }, '+=1.48');
          }}
        />
      </div>
      <Frame
        className={clsx(
          'fixed inset-0 z-1 object-cover',
          'max-lg:-top-[10vh] max-lg:w-[160vw] max-lg:-left-[30vw]',
          'lg:scale-[1.2]',
          'gsap:frame/source',
        )}
        data-flip-id={`${poster.slug}:frame`}
      />
      <Stamp
        className={clsx(
          'fixed -inset-0 z-5',
          'overflow-hidden',
          'gsap:stamp/source',
          'gsap:hidden',
          { 'text-[#5D8BBA]': '#5D8BBA' === poster.bg },
        )}
        data-flip-id={`${poster.slug}:stamp`}
      />
      {/* Keep the deck's brand lettering behind every card throughout the entrance. */}
      <FlipIndex poster={poster} showTitles={false} />
      <div
        ref={intro}
        className={clsx(
          'absolute top-0 left-0 right-0 bottom-0 z-10',
          'flex flex-col justify-center items-center',
          'md:pb-40',
          'text-dust',
          'gsap:hidden',
        )}
      >
        <HeroMountains
          width="223"
          height="74"
          className={clsx('absolute', 'max-lg:h-12', 'gsap:moutains')}
        />
        <div className="relative">
          <div className="absolute left-0 right-0 -top-16 flex justify-between overflow-hidden">
            <div
              className={clsx('font-neue-montreal font-bold text-md lg:text-[2rem]', 'gsap:text')}
            >
              Yohoia
            </div>
            <div
              className={clsx('font-neue-montreal font-bold text-md lg:text-[2rem]', 'gsap:text')}
            >
              {new Date().getFullYear()}
            </div>
          </div>
          <h1 className="font-cenzo-flare text-[20vw] lg:text-[14vw] font-black uppercase leading-[0.8] tracking-wider text-center">
            <div className="gsap:name overflow-hidden">DESIGN</div>
            <div className="gsap:name overflow-hidden">SPECORA</div>
          </h1>
          <div className="absolute left-0 right-0 -bottom-16 flex justify-between overflow-hidden">
            <div
              className={clsx(
                'font-neue-montreal font-bold text-md lg:text-[2rem]',
                'grid grid-cols-12 gap-8 lg:gap-20 w-full',
              )}
            >
              <div
                className={clsx(
                  'flex justify-between w-full col-span-2',
                  'gsap:footer',
                  'gsap:text',
                )}
              >
                BY
              </div>
              <div
                className={clsx(
                  'flex justify-between w-full col-span-10',
                  'gsap:footer',
                  'gsap:text',
                )}
              >
                SPECORA
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        className={clsx(
          'absolute bottom-24 left-0 right-0 z-10 text-center ml-body max-w-2xl mx-auto',
          'max-md:px-8',
          'gsap:hidden gsap:description',
        )}
      >
        探索品牌的色彩、字体与组件。阅读设计规范，找到下一个项目的起点。
      </div>
      <div
        className={clsx(
          'absolute inset-0 z-5 bg-black/30 mix-blend-multiply',
          'gsap:backdrop',
        )}
      />
    </aside>
  );
}
