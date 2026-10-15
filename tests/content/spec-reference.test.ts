import { FIXTURE_CONTENT_ROOT } from '../fixtures/content-root';
import { expect, it } from 'vitest';
import { getSystemContent } from '../../src/lib/content/node';
import { buildSpecExports, buildSpecPreview } from '../../src/lib/spec/reference';

const content = getSystemContent('linear', FIXTURE_CONTENT_ROOT);
const markdown = content.markdown;
const css = content.artifacts.find((file) => file.path === 'theme.css')!.content!;
const tokens = content.artifacts.find((file) => file.path === 'tokens.json')!.content!;

it('builds the reference sections from published tokens and Markdown tables', () => {
  const preview = buildSpecPreview(markdown, tokens, content.manifest.summary.description);
  expect(preview.description).toBe(content.manifest.summary.description);
  expect(preview.colors).toEqual([
    {
      group: '基础',
      items: [
        { name: '背景', hex: '#14151A' },
        { name: '辅助', hex: '#23252D' },
        { name: '文字', hex: '#F5F5F5' },
      ],
    },
    { group: '强调', items: [{ name: '强调', hex: '#5E6AD2' }] },
  ]);
  expect(preview.typeScale).toEqual([
    { name: '标题', family: 'Inter', size: 32, weight: 500 },
    { name: '小标题', family: 'Inter', size: 24, weight: 500 },
    { name: '正文', family: 'Inter', size: 16, weight: 400 },
    { name: '辅助', family: 'Inter', size: 14, weight: 400 },
  ]);
  expect(preview.fonts).toEqual([{ family: 'Inter', weights: [400, 500] }]);
  expect(preview.spacing).toEqual([8, 16, 24, 32, 48]);
  expect(preview.radius).toEqual([{ name: 'control', value: 5 }]);
  expect(preview.doRules).toHaveLength(3);
  expect(preview.dontRules).toEqual([]);
  expect(preview).not.toHaveProperty('shadow');
});

it('reads actual Markdown tables and rules without treating fenced samples as sections', () => {
  const source = [
    '# Example',
    '```md',
    '## Typography',
    '| Role | Size | Weight |',
    '| --- | --- | --- |',
    '| Incorrect | 99px | 900 |',
    '```',
    '## Typography',
    '| Role | Size | Weight |',
    '| --- | --- | --- |',
    '| Body | 17px | 450 |',
    '## Guidelines',
    '- Keep the copy legible.',
    '- Do not use tiny type.',
  ].join('\n');
  const preview = buildSpecPreview(source, tokens, 'Example');
  expect(preview.typeScale).toEqual([{ name: 'Body', family: 'Inter', size: 17, weight: 450 }]);
  expect(preview.doRules).toEqual(['Keep the copy legible.']);
  expect(preview.dontRules).toEqual(['Do not use tiny type.']);
});

it('provides four exports while preserving the exact published source files', () => {
  const exports = buildSpecExports(markdown, css, tokens);
  expect(
    exports.map(({ id, label, filename, sourcePath }) => ({ id, label, filename, sourcePath })),
  ).toEqual([
    {
      id: 'design',
      label: 'DESIGN.md',
      filename: 'DESIGN.md',
      sourcePath: 'DESIGN.md',
    },
    {
      id: 'tailwind',
      label: 'Tailwind v4',
      filename: 'tailwind.css',
      sourcePath: undefined,
    },
    {
      id: 'css',
      label: 'CSS Variables',
      filename: 'theme.css',
      sourcePath: 'theme.css',
    },
    {
      id: 'tokens',
      label: 'Design Tokens',
      filename: 'tokens.json',
      sourcePath: 'tokens.json',
    },
  ]);
  expect(exports[0].extended).toBe(markdown);
  expect(exports[2].extended).toBe(css);
  expect(exports[3].extended).toBe(tokens);
  expect(exports[0].compact?.length).toBeLessThan(markdown.length);
  expect(exports[0].compact).toContain('标题: 32px / 500');
  expect(exports[1].extended).toContain('@theme {');
  expect(exports[1].extended).toContain('--color-accent: #5E6AD2;');
  expect(exports.slice(1).every((file) => file.compact === undefined)).toBe(true);
  expect(exports.map((entry) => (entry.compact ?? '') + entry.extended).join('\n')).not.toContain(
    'shadow',
  );
});

it('rejects invalid token content before generating preview or CSS', () => {
  const invalid = JSON.stringify({ ...JSON.parse(tokens), colors: { 背景: 'url(bad)' } });
  expect(() => buildSpecPreview(markdown, invalid, '')).toThrow();
  expect(() => buildSpecExports(markdown, css, invalid)).toThrow();
});
