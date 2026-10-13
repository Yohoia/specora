'use client';
import type { ComponentRef, PropsWithChildren } from 'react';
import type { BrandPoster, PosterProps } from '@/lib/atlas/types';
type DetailProps = PropsWithChildren<PosterProps & { next?: BrandPoster }>;
// 源行号: mirror/_pretty/slug-f0b9588e643ea5ae.js:205-1089 (module 4383)
// 海报详情页: Lenis 平滑滚动 + 静态海报 hero + 滚动叙事 + 回首页 Flip 转场
import { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import Link from '@/components/atlas/TransitionLink';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitText from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import clsx from 'clsx';
import { ReactLenis, useLenis } from 'lenis/react';
import { PosterCard } from '@/components/atlas/PosterCard';
import { usePreviousPath } from '@/lib/atlas/store';
import { useCursor } from '@/components/atlas/CursorProvider';
import { MountainDivider } from '@/components/atlas/Dividers';
import { FlipHero } from '@/components/atlas/FlipHero';
import { PathShape, pathSteps } from '@/components/atlas/PathShape';
import { SourceSiteLink } from '@/components/atlas/SourceSiteLink';
import { NextBrand } from './detail/NextBrand';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const LeavePoster = dynamic(
  () => import('@/components/atlas/LeavePoster').then((e) => e.LeavePoster),
  { ssr: false },
);
const LeaveDiscover = dynamic(
  () => import('@/components/atlas/LeaveDiscover').then((e) => e.LeaveDiscover),
  { ssr: false },
);

/* ===== y: Hero（源 L247-370） ===== */
function Hero({ poster: s }: PosterProps) {
  const n = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(
        {
          isDesktop: '(min-width: 1024px)',
          isMobile: '(max-width: 1023px)',
        },
        (e) => {
          const a = e.conditions?.isDesktop;
          const i = e.conditions?.isMobile;
          gsap.utils.toArray<Element>('.gsap\\:name', n.current).forEach((e) => {
            const t = new SplitText(e, { type: 'chars' });
            const s = t.chars.length;
            gsap.fromTo(
              t.chars,
              { 'will-change': 'transform' },
              {
                ease: 'power1.in',
                y: (e) =>
                  (s / 2 -
                    (e < Math.ceil(s / 2)
                      ? e
                      : Math.ceil(s / 2) - Math.abs(Math.floor(s / 2) - e) - 1) +
                    6) *
                  (a ? -80 : -24),
                stagger: { amount: 0.076, from: 'center' },
                scrollTrigger: {
                  id: 'poster-hero-name',
                  trigger: n.current,
                  start: 'top top',
                  end: () => (a ? 'bottom bottom' : 'bottom bottom-=20%'),
                  scrub: 1,
                },
              },
            );
          });
          gsap.to('.gsap\\:text', {
            scrollTrigger: {
              id: 'poster-hero-text',
              trigger: n.current,
              scrub: true,
              start: 'top top',
              end: () => (a ? 'center center+=20%' : 'bottom bottom-=20%'),
            },
            autoAlpha: 0,
            ease: 'none',
          });
          i && gsap.from('.gsap\\:mountain', { yPercent: 100, duration: 0.6, ease: 'power4.out' });
        },
      );
    },
    { scope: n },
  );
  return (
    <figure ref={n} className={clsx('relative', 'max-lg:h-lvh', 'lg:aspect-square')}>
      <Image fill priority src={s.image} alt={s.name} className="object-cover" sizes="100vw" />
      <figcaption className="sticky top-20 text-center z-5">
        <h1 className="relative z-1 ml-title mb-2" style={{ color: s.fg }}>
          <span className={clsx('block whitespace-nowrap', 'gsap:name')}>
            {s.name.split('\n')[0]}
          </span>
          <span className={clsx('block whitespace-nowrap', 'gsap:name')}>
            {s.name.split('\n')[1]}
          </span>
        </h1>
        <div className={clsx('gsap:text', 'relative z-10')}>
          <p className={clsx('inline-flex flex-col', 'ml-body leading-tight', 'lg:flex-row')}>
            <SourceSiteLink poster={s} />
          </p>
        </div>
      </figcaption>
      <MountainDivider
        className={clsx('absolute -bottom-px left-0 right-0 z-5', 'gsap:mountain')}
        style={{ fill: s.bg }}
      />
    </figure>
  );
}

/* ===== N: Description（源 L371-460） ===== */
function DiscoverHandoff({ poster: t }: PosterProps) {
  const n = useRef<HTMLElement>(null);
  const { previousPath: previous } = usePreviousPath();
  const [active] = useState((previous ?? '').replace(/\/$/, '') === '/discover');
  useGSAP(
    () => {
      if (!active || !n.current) return;
      const layers = gsap.utils.toArray<HTMLElement>(
        [
          '.gsap\\:poster\\/destination',
          '.gsap\\:title\\/destination',
          '.gsap\\:frame\\/destination',
          '.gsap\\:stamp\\/destination',
          '.gsap\\:shadow\\/destination',
        ].join(', '),
        n.current,
      );
      layers.forEach((layer) => layer.classList.add('active'));
      gsap.set(n.current.querySelectorAll('.gsap\\:stamp\\/destination g'), { autoAlpha: 0 });
      const poster = n.current.querySelector<HTMLElement>('.gsap\\:poster\\/destination');
      const tl = gsap.timeline();
      if (poster) {
        tl.fromTo(poster, { scale: 1.002 }, { scale: 1, duration: 0.58, ease: 'power2.out' }, 0);
      }
      tl.fromTo(
        n.current,
        { autoAlpha: 1 },
        { autoAlpha: 0, duration: 0.62, ease: 'power2.inOut' },
        0.1,
      ).set(n.current, { display: 'none' });
    },
    { scope: n, dependencies: [active, t.slug] },
  );
  if (!active) return null;
  return (
    <aside
      id="discover-handoff"
      ref={n}
      aria-hidden="true"
      className="fixed inset-0 z-6 pointer-events-none"
    >
      <FlipHero poster={t} />
    </aside>
  );
}

function Description({ poster: t }: PosterProps) {
  const s = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const e = new SplitText('.gsap\\:description', { type: 'lines' });
      const t = gsap.timeline({});
      t.from('.gsap\\:postcard', {
        scrollTrigger: {
          id: 'poster-poster',
          trigger: '.gsap\\:postcard',
          scrub: true,
          start: 'top bottom',
          end: 'top top',
        },
        y: 120,
        autoAlpha: 0,
      });
      e.lines.forEach((e) => {
        const s = new SplitText(e, { type: 'words' });
        t.from(s.words, {
          scrollTrigger: {
            id: 'poster-description',
            trigger: e,
            scrub: 1,
            start: 'top bottom',
            end: 'top 75%',
          },
          opacity: 0,
          duration: 1,
          ease: 'none',
          stagger: 0.1,
        });
      });
    },
    { scope: s },
  );
  return (
    <section
      ref={s}
      className={clsx(
        'py-20 md:py-40',
        'text-3xl leading-none font-bold font-neue-montreal uppercase',
        'lg:text-5xl',
      )}
      style={{ backgroundColor: t.bg }}
    >
      <div
        className={clsx(
          'px-8 max-w-[33ch] mx-auto mb-20 space-y-10',
          'md:px-0 md:mb-40 md:space-y-20',
        )}
      >
        <p className={clsx('ml-body opacity-80 whitespace-nowrap')}>{t.caption}</p>
        <p className={clsx('gsap:description')}>{t.description}</p>
      </div>
      <div className={clsx('max-w-xs md:max-w-lg mx-auto', 'gsap:postcard')}>
        <PosterCard poster={t} flipEnabled={false} />
      </div>
    </section>
  );
}

/* ===== P: EntryOverlay（源 L704-870） ===== */
function EntryOverlay({ poster: t }: PosterProps) {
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

/* ===== D: Page（源 L871-1060） ===== */
export default function PosterPage({ poster: s, next: n, children }: DetailProps) {
  const i = useRef<ComponentRef<typeof ReactLenis>>(null);
  const [c, m] = useState(false);
  const { setCursor: h } = useCursor();
  useLenis(
    (e) => {
      if (e.actualScroll > 0.4 * window.innerHeight && !c) {
        h({ indications: [] });
        m(true);
      }
    },
    [c],
  );
  useEffect(() => {
    function e(e: number) {
      i.current?.lenis?.raf(1000 * e);
    }
    gsap.ticker.add(e);
    gsap.ticker.lagSmoothing(0); // Q9: 全局副作用照抄
    gsap.set(document.body, { overflow: 'auto' });
    return () => {
      gsap.ticker.remove(e);
    };
  }, []);
  return (
    <ReactLenis root ref={i} options={{ smoothWheel: true }} autoRaf={false}>
      <article style={{ backgroundColor: s.bg }} className="relative overflow-hidden w-screen">
        <div id="page-content">
          <Hero poster={s} />
          <Description poster={s} />
          <section className="specora-content" id="brand-specification">
            {children}
            <nav className="reference-detail-navigation" aria-label="品牌导航">
              <Link href="/">
                <ArrowLeft size={18} aria-hidden="true" /> 返回首页
              </Link>
              <Link href="/discover">
                All brands <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </nav>
          </section>
          {n && n.slug !== s.slug && <NextBrand poster={n} />}
        </div>
      </article>
      <DiscoverHandoff poster={s} />
      <EntryOverlay poster={s} />
      <LeavePoster poster={s} />
      <LeaveDiscover poster={s} />
    </ReactLenis>
  );
}
