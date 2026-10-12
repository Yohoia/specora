// Preserve original rule order/values; scope only selectors and localize font URLs.
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
const require = createRequire(import.meta.url);
const nextRequire = createRequire(require.resolve('next/package.json'));
const postcss = nextRequire('postcss');
const source = await readFile(
  new URL('../src/reference/styles/original.css', import.meta.url),
  'utf8',
);
const css = postcss.parse(source);
css.walkRules((rule) => {
  if (rule.parent.type === 'atrule' && rule.parent.name.endsWith('keyframes')) return;
  // Native nested selectors already inherit the scoped parent (cursor labels).
  if (rule.parent.type === 'rule') return;
  rule.selectors = rule.selectors.map((selector) => {
    if (selector === 'html') return 'html:has(.lessinia-site)';
    if (selector.startsWith('html.lenis'))
      return selector.replace('html.lenis', 'html:has(.lessinia-site).lenis');
    if (selector.startsWith('.lenis')) return 'html:has(.lessinia-site)' + selector;
    if (selector === 'body' || selector === ':host') return '.lessinia-site';
    // The source element reset must not override the embedded document typography.
    if (/^[a-z][a-z0-9-]*$/.test(selector))
      return '.lessinia-site ' + selector + ':where(:not(.specora-content *))';
    return '.lessinia-site ' + selector;
  });
});
css.walkDecls((decl) => {
  decl.value = decl.value.replaceAll('/_next/static/media/', '/reference/fonts/');
});
await writeFile(
  new URL('../src/reference/styles/compiled.css', import.meta.url),
  '/* Generated from original.css; run node scripts/prepare-reference-css.mjs. */\n' +
    css.toString(),
);
