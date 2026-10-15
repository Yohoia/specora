import { expect, it } from 'vitest';
import { buildSpecPreview, buildSpecExports } from '../../src/lib/spec/reference';

const token = ($value: unknown, $type: string) => ({ $value, $type });
const source = JSON.stringify({
  color: { black: token('#000000', 'color'), overlay: token('#00000029', 'color') },
  font: {
    'figma-sans': token('figmaSans, sans-serif', 'fontFamily'),
    'figma-mono': token('figmaMono, monospace', 'fontFamily'),
  },
  typography: {
    body: token(
      { fontFamily: 'figmaSans, sans-serif', fontSize: '16px', fontWeight: '320' },
      'typography',
    ),
    code: token(
      { fontFamily: 'figmaMono, monospace', fontSize: '12px', fontWeight: '400' },
      'typography',
    ),
  },
  spacing: { negative: token('-16px', 'dimension'), small: token('4px', 'dimension') },
  radius: { circle: token('50%', 'dimension'), control: token('8px', 'dimension') },
  shadow: { hairline: token('#00000029 0px 0px 0px 1px inset', 'shadow') },
  $extensions: { source: { evidence: ['keep-original-evidence'] } },
});
const markdown = `# Figma
## Tokens — Typography
### Type Scale
| Role | Family | Weight | Size |
| --- | --- | --- | --- |
| Body | Figma Sans | 320 | 16px |
## Do's and Don'ts
### Do
- Keep neutral UI.
### Don't
- Do not infer editor states.
`;

it('reads extractor tokens without losing alpha, variable weights, negative spacing or percentage radii', () => {
  const preview = buildSpecPreview(markdown, source, 'Source description');
  expect(preview.colors[0].items).toContainEqual({ name: 'overlay', hex: '#00000029' });
  expect(preview.fonts).toEqual([
    { family: 'Figma Sans', weights: [320] },
    { family: 'Figma Mono', weights: [400] },
  ]);
  expect(preview.typeScale).toEqual([
    { name: 'Body', family: 'Figma Sans', size: 16, weight: 320 },
  ]);
  expect(preview.spacing).toEqual([-16, 4]);
  expect(preview.radius).toContainEqual({ name: 'circle', value: '50%' });
  expect(preview.shadows).toEqual([{ name: 'hairline', value: '#00000029 0px 0px 0px 1px inset' }]);
  expect(preview.doRules).toEqual(['Keep neutral UI.']);
  expect(preview.dontRules).toEqual(['Do not infer editor states.']);
});

it('uses supplied Compact and Tailwind files and preserves the complete original JSON', () => {
  const css = ':root { --source-only: 12px; }\n';
  const compact = '# Original compact\n';
  const tailwind = '@theme { --font-source: source; }\n';
  const exports = buildSpecExports(markdown, css, source, {
    compactMarkdown: compact,
    tailwindCss: tailwind,
  });
  expect(exports[0].compact).toBe(compact);
  expect(exports[0].compactSourcePath).toBe('DESIGN.compact.md');
  expect(exports[1].extended).toBe(tailwind);
  expect(exports[1].sourcePath).toBe('tailwind.css');
  expect(exports[2].extended).toBe(css);
  expect(exports[3].extended).toBe(source);
});

it('rejects malformed color values rather than inserting them into preview styles', () => {
  const invalid = JSON.parse(source);
  invalid.color.black.$value = 'url(invalid)';
  expect(() => buildSpecPreview(markdown, JSON.stringify(invalid), '')).toThrow();
});

it('offers Compact only for the design document and preserves the other original files', () => {
  const css = ':root { --source-only: 12px; }\n';
  const tailwind = '@theme { --font-source: source; }\n';
  const compactMarkdown = '# Compact source\n';
  const exports = buildSpecExports(markdown, css, source, {
    compactMarkdown,
    tailwindCss: tailwind,
  });
  expect(exports[0]).toMatchObject({
    compact: compactMarkdown,
    compactSourcePath: 'DESIGN.compact.md',
  });
  for (const file of exports.slice(1)) {
    expect(file).not.toHaveProperty('compact');
    expect(file).not.toHaveProperty('compactSourcePath');
  }
  expect(exports.find((file) => file.id === 'css')?.extended).toBe(css);
  expect(exports.find((file) => file.id === 'tailwind')?.extended).toBe(tailwind);
  expect(exports.find((file) => file.id === 'tokens')?.extended).toBe(source);
});

it('uses the actual font family instead of an extractor token identifier', () => {
  const input = JSON.parse(source);
  input.font = { 'font-inter-variable-stack': token('"Inter Variable", system-ui', 'fontFamily') };
  input.typography = {
    body: token(
      { fontFamily: '"Inter Variable", system-ui', fontSize: '16px', fontWeight: '510' },
      'typography',
    ),
  };
  expect(buildSpecPreview(markdown, JSON.stringify(input), '').fonts).toEqual([
    { family: 'Inter Variable', weights: [510] },
  ]);
});
