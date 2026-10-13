import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  { rules: { '@next/next/no-img-element': 'off' } },
  {
    // Imperative animation code uses guarded calls and ternaries with side effects.
    // Keep unused-expression checks enabled, while accepting these deliberate forms.
    files: ['src/components/atlas/**/*.tsx', 'src/lib/atlas/**/*.ts'],
    rules: {
      '@typescript-eslint/no-unused-expressions': [
        'error',
        {
          allowShortCircuit: true,
          allowTernary: true,
        },
      ],
    },
  },
  globalIgnores(['.next/**', 'out/**', 'design/**', 'public/**', 'next-env.d.ts']),
]);
