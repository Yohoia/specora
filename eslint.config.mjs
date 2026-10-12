import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  { rules: { '@next/next/no-img-element': 'off' } },
  {
    // Source-port code keeps its original imperative GSAP lifecycle and lexical forms.
    // Application adapters retain the ordinary repository lint rules.
    files: [
      'src/reference/components/{AboutPage,CursorProvider,DiscoverPage,Dividers,FlipHero,FlipIndex,Frame,Header,HeroMountains,HomePage,InfiniteGrid,LeaveAbout,LeaveDiscover,LeavePoster,PathShape,PosterCard,PosterPage,Shadow,Stamp,TrackPath}.js',
      'src/reference/lib/*.js',
    ],
    rules: {
      'react-hooks/refs': 'off',
      'react-hooks/use-memo': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/exhaustive-deps': 'off',
      '@typescript-eslint/no-this-alias': 'off',
      '@typescript-eslint/no-unused-expressions': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
    },
  },
  globalIgnores(['.next/**', 'out/**', 'design/**', 'public/**', 'next-env.d.ts']),
]);
