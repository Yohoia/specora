'use client';
// 源行号: mirror/_pretty/about-8b3b85717e2c905b.js:68-441 (module 3754)
// SSR 结构对齐: mirror/about/index.html
import { forwardRef, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitText from 'gsap/SplitText';
import clsx from 'clsx';
import { ReactLenis } from 'lenis/react';
import { useRive } from '@rive-app/react-canvas-lite';
import { SEOHead } from '@/reference/components/SEOHead';
import { LeaveAbout } from '@/reference/components/LeaveAbout';
import { LeaveDiscover } from '@/reference/components/LeaveDiscover';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const CREDITS = [
  {
    name: 'Andrea',
    surname: 'Rubele',
    role: 'Illustrator',
    username: 'andrearubele',
    website: 'https://www.andrearubele.com/',
    animal: 'falco',
  },
  {
    name: 'Lorenzo',
    surname: 'Girardi',
    role: 'Developer',
    username: 'iosonorenso',
    website: 'https://www.loregirardi.it/',
    animal: 'fringuello',
  },
  {
    name: 'ET',
    surname: 'STUDIO',
    role: 'Art Direction',
    username: 'et__studio',
    website: 'https://e-t.studio/',
    animal: 'barbagianni',
  },
];

const Credit = forwardRef(function Credit({ credit: a }, t) {
  const s = useRef(null);
  const { RiveComponent: RiveCanvas } = useRive({
    src: '/reference/animations/' + a.animal + '.riv',
    autoplay: true,
  });
  useGSAP(
    () => {
      gsap.matchMedia().add(
        {
          isDesktop: '(min-width: 1024px)',
          isMobile: '(max-width: 1023px)',
        },
        (e) => {
          const a2 = gsap.timeline();
          const r = e.conditions?.isDesktop;
          a2.add(() => {
            gsap.utils.toArray('.gsap\\:name', s.current).forEach((e) => {
              const t = new SplitText(e, { type: 'chars', reduceWhiteSpace: true });
              const a3 = t.chars.length;
              a3 &&
                gsap.from(t.chars, {
                  ease: 'power1',
                  'will-change': 'transform',
                  duration: 2,
                  y: (e) =>
                    (a3 / 2 -
                      (e < Math.ceil(a3 / 2)
                        ? e
                        : Math.ceil(a3 / 2) - Math.abs(Math.floor(a3 / 2) - e) - 1) +
                      6) *
                    (r ? 40 : 16),
                  stagger: { amount: 0.076, from: 'center' },
                  scrollTrigger: {
                    id: 'about-credit-name',
                    trigger: s.current,
                    start: 'bottom bottom+=32%',
                    end: 'bottom bottom-=10%',
                    scrub: 1,
                  },
                });
            });
          }, 'start');
          a2.from('.gsap\\:text', {
            scrollTrigger: {
              id: 'about-credit-text',
              trigger: s.current,
              scrub: true,
              start: 'bottom bottom',
              end: 'bottom center+=36%',
            },
            stagger: 0.2,
            y: 18,
            autoAlpha: 0,
            ease: 'none',
          });
        },
      );
    },
    { scope: s, dependencies: [] },
  );
  // SSR 结构对齐（源 about/index.html）
  return (
    <article ref={s} className="relative flex flex-col">
      <a href={a.website} target="_blank" rel="noopener">
        <h2 className="ml-name text-center">
          <span className="gsap:name gsap:title">{a.name}</span>
          <br />
          <span className="gsap:name gsap:title">{a.surname}</span>
        </h2>
      </a>
      <div className="relative w-full max-w-xs lg:max-w-2xl m-auto">
        <div className="gsap:animal absolute top-0 left-0 -bottom-12 right-0 m-auto aspect-square w-64 md:w-128 pointer-events-none">
          <RiveCanvas />
        </div>
        <div className="w-full flex justify-between gsap:credit">
          <p className="ml-body gsap:text">{a.role}</p>
          <a
            href={`https://www.instagram.com/${a.username}/`}
            rel="noopener"
            target="_blank"
            className="ml-body gsap:text"
          >
            @{a.username}
          </a>
        </div>
      </div>
    </article>
  );
});

function AboutInner({ items: t }) {
  const n = useRef(null);
  const l = useRef(null);
  const c = useRef(null);
  const scope = useRef(null);
  useGSAP(
    () => {
      gsap
        .matchMedia()
        .add({ isDesktop: '(min-width: 1024px)', isMobile: '(max-width: 1023px)' }, (media) => {
          const desktop = media.conditions.isDesktop;
          const tl = gsap.timeline();
          tl.set(scope.current, { autoAlpha: 1 });
          const description = new SplitText('.gsap\\:description', { type: 'lines,words,chars' });
          tl.set(description.lines, { opacity: 0 });
          gsap.utils.toArray('.gsap\\:title', scope.current).forEach((el, row) => {
            const split = new SplitText(el, { type: 'chars', reduceWhiteSpace: true });
            const count = split.chars.length;
            if (count)
              tl.from(
                split.chars,
                {
                  ease: 'expo.out',
                  autoAlpha: 0,
                  willChange: 'transform',
                  y: (index) =>
                    (count / 2 -
                      (index < Math.ceil(count / 2)
                        ? index
                        : Math.ceil(count / 2) - Math.abs(Math.floor(count / 2) - index) - 1) +
                      6) *
                    (desktop ? 24 : 8),
                  stagger: { amount: 0.076, from: 'center' },
                  duration: 1.8,
                },
                'start+=' + 0.24 * row,
              );
          });
          tl.from(
            '.gsap\\:animal',
            {
              y: desktop ? 200 : 40,
              autoAlpha: desktop ? 1 : 0,
              stagger: 0.24,
              ease: 'expo.out',
              duration: 1,
            },
            'start+=0.84',
          );
          tl.to(
            description.lines,
            { opacity: 1, duration: 1, ease: 'expo.out.out', stagger: 0.1 },
            'start+=32%',
          );
          tl.from(
            '.gsap\\:credit',
            { y: 16, autoAlpha: 0, ease: 'expo.out', duration: 1.2 },
            'start+=80%',
          );
          tl.fromTo(
            '.gsap\\:cloud',
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 1.2, stagger: 0.14 },
            'start+=0.2',
          );
          tl.add(() => window.dispatchEvent(new Event('menu-enter')), 'start');
          const scroll = gsap.timeline({
            scrollTrigger: {
              trigger: '.gsap\\:mountain',
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: 0.58,
            },
          });
          scroll.to('.gsap\\:cloud', {
            scrollTrigger: {
              trigger: '.gsap\\:clouds',
              start: 'top top',
              end: '+=300%',
              scrub: 0.58,
            },
            ease: 'none',
            y: -240,
            xPercent: (index) => (index % 2 === 0 ? -80 : 80),
          });
          scroll.to('.gsap\\:clouds', { yPercent: -80 });
        });
    },
    { scope, dependencies: [] },
  );
  return (
    <>
      <SEOHead title="About Specora" />
      <article
        ref={scope}
        className="grid gap-28 gsap:hidden"
        style={{ backgroundColor: '#4b9cff' }}
      >
        <div className="fixed inset-0 z-0 gsap:clouds">
          <Image
            src="/reference/images/cloud-left.png"
            alt="Clouds"
            className={clsx('absolute left-0 -bottom-[8%] z-0', 'max-md:hidden', 'gsap:cloud')}
            width="436"
            height="486"
            priority
          />
          <Image
            src="/reference/images/cloud-right.png"
            alt="Clouds"
            className={clsx('absolute right-0 top-[8%] z-0', 'max-md:hidden', 'gsap:cloud')}
            width="436"
            height="486"
            priority
          />
        </div>
        <div id="page-content" className="relative z-1 text-center pt-32 lg:pt-56">
          <h1 className="ml-title mb-4 gsap:title"> Specora </h1>
          <p className="ml-body max-w-2xl m-auto px-8 gsap:description">
            探索品牌的设计语言。阅读规范，复制色彩与样式，下载 Markdown、CSS 和 Tokens。
            本项目的山景插画与视觉动效来自 Francobolli per la Lessinia，原作创作者列于下方。
          </p>
        </div>
        <ul className="grid gap-32 lg:gap-64 pt-32">
          {CREDITS.map((credit, idx) => (
            <li key={credit.username} className="flex flex-col">
              <Credit ref={idx === 0 ? n : idx === 1 ? l : c} credit={credit} />
            </li>
          ))}
        </ul>
        <div className={clsx('relative z-1', 'gsap:mountain')}>
          <Image
            src="/reference/images/peak.png"
            width={1024}
            height={1024}
            sizes="100vw"
            alt="Valle delle Sfingi"
            className="w-full -mt-16"
          />
        </div>
      </article>
      <LeaveAbout poster={t?.[0]} />
      <LeaveDiscover poster={t?.[0]} />
    </>
  );
}

export default function AboutPage({ posterItems: t }) {
  return (
    <ReactLenis root options={{ smoothWheel: true }} autoRaf>
      <AboutInner items={t} />
    </ReactLenis>
  );
}
