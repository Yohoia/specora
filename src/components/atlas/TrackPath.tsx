'use client';
import type { ComponentProps } from 'react';
// 源行号: mirror/_pretty/215.a7d8fd005824eaf0.js:4-55 (module 4215)
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import clsx from 'clsx';

gsap.registerPlugin(DrawSVGPlugin, useGSAP);

const TRACK_D =
  'M17.5 -0.5V17.5L25.5 43.5L12 59L5.5 87L17.5 112L52.5 101L83 115.5L94.5 157L83 187L109.5 207L143 202.5L161.5 178L152.5 144H190.5L206.5 121.5L209.5 97.5L232.5 103.5L250 124.5L289.5 137.5L279.5 170.5L304.5 196H348L354 170.5L372.5 140L401 129.5L421 103.5L449 129.5L466.5 144L478.5 168L497.5 192V222.5L528.5 233L553.5 239';

export function TrackPath(L: ComponentProps<'svg'> & { index: number }) {
  const s = useRef<SVGSVGElement>(null);
  useGSAP(
    () => {
      gsap.set('.gsap\\:mask', { drawSVG: 0 });
    },
    { scope: s },
  );
  return (
    <svg viewBox="0 0 555 245" fill="none" xmlns="http://www.w3.org/2000/svg" ref={s} {...L}>
      <defs>
        <mask id={'theMask_' + L.index} maskUnits="userSpaceOnUse">
          <path
            className={clsx('stroke-[7] md:stroke-[11]', 'gsap:mask')}
            d={TRACK_D}
            stroke="#fff"
            vectorEffect="non-scaling-stroke"
          />
        </mask>
      </defs>
      <g mask={'url(#theMask_' + L.index + ')'}>
        <path
          className="stroke-[7] md:stroke-[11]"
          d={TRACK_D}
          strokeLinejoin="round"
          strokeDasharray="14 8"
          vectorEffect="non-scaling-stroke"
        />
      </g>
    </svg>
  );
}
