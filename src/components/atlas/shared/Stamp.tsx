import type { ComponentProps } from 'react';
import type { PosterProps } from '@/lib/atlas/types';

export function Stamp({ poster, ...props }: ComponentProps<'svg'> & PosterProps) {
  const { name, logo_data_url } = poster.system;
  const label = name.toLocaleUpperCase('en-US');

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 968.2 1292" aria-hidden="true" {...props}>
      {/* Keep exactly two groups: the shared transition animates top and bottom separately. */}
      <g className="fill-dust">
        <text
          x="33"
          y="98"
          fontSize={Math.min(90, 1050 / Math.max(Array.from(label).length, 1))}
          className="font-cenzo-flare font-black"
        >
          {label}
        </text>
        {logo_data_url ? (
          <image x="818" y="33" width="117" height="128" href={logo_data_url} />
        ) : (
          <text
            x="876.5"
            y="121"
            textAnchor="middle"
            fontSize="78"
            className="font-cenzo-flare font-black"
          >
            {Array.from(label)[0]}
          </text>
        )}
      </g>
      <g className="fill-current">
        <text x="33" y="1227" fontSize="90" className="font-cenzo-flare font-black">
          DESIGN
        </text>
      </g>
    </svg>
  );
}
