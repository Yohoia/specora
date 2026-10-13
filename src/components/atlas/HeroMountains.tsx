import type { ComponentProps } from 'react';
// 源行号: mirror/_pretty/index-cc04d34b119f8e28.js:385-400
const PATHS = [
  'M91.0094 11.2009L54.8613 73.8095H165.942L129.794 11.2009C121.177 -3.72581 99.6266 -3.72581 91.0094 11.2009Z',
  'M20.2304 40.0524L0.742188 73.8093H78.5034L59.0152 40.0524C50.398 25.1257 28.8476 25.1257 20.2304 40.0524Z',
  'M163.846 40.0524L144.357 73.8093H222.119L202.63 40.0524C194.013 25.1257 172.463 25.1257 163.846 40.0524Z',
];

export function HeroMountains(e: ComponentProps<'svg'>) {
  return (
    <svg
      width="223"
      height="74"
      viewBox="0 0 223 74"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...e}
    >
      {PATHS.map((d, i) => (
        <path key={i} d={d} className="fill-current" />
      ))}
    </svg>
  );
}
