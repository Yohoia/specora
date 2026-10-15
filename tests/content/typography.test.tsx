import fs from 'node:fs';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { SpecReferencePanel } from '../../src/components/spec/SpecReferencePanel';
import styles from '../../src/components/spec/SpecReferencePanel.module.css';
import { buildSpecPreview } from '../../src/lib/spec/reference';

it('keeps mixed font families through parsing, sample rendering and font-specific sizes', () => {
  const tokens = JSON.parse(fs.readFileSync('tests/fixtures/systems/linear/tokens.json', 'utf8'));
  tokens.fonts = [
    { family: 'Inter', weights: [400] },
    { family: 'Example Mono', weights: [500] },
  ];
  const markdown = `# Example
## Typography
| Role | Family | Size | Weight |
| --- | --- | --- | --- |
| Body | Inter | 16px | 400 |
| Caption | Inter | 16px | 400 |
| Code | Example Mono | 12px | 500 |
| Fallback | | 18px | 400 |
`;
  const preview = buildSpecPreview(markdown, JSON.stringify(tokens), 'Example');
  expect(preview.typeScale).toContainEqual({
    name: 'Code',
    family: 'Example Mono',
    size: 12,
    weight: 500,
  });
  expect(preview.typeScale.at(-1)?.family).toBe('Inter');
  const html = renderToStaticMarkup(
    <SpecReferencePanel name="Example" sourceUrl="https://example.com" preview={preview} />,
  );
  expect(html).toContain(
    'font-family:&quot;Example Mono&quot;, Helvetica, sans-serif;font-size:12px',
  );
  const rows = html
    .split(`<div class="${styles.fontRow}">`)
    .slice(1)
    .map((row) => row.split('</section>')[0]);
  expect(rows[0]).toContain('<span>Sizes</span><span>16px, 18px</span>');
  expect(rows[1]).toContain('<span>Sizes</span><span>12px</span>');
  expect(rows[1]).not.toContain('16px');
});

it.each([
  ['notion', 'Lyon Text'],
  ['figma', 'Figma Mono'],
  ['linear', 'Berkeley Mono'],
])('preserves the secondary family in the actual %s design document', (slug, family) => {
  const directory = path.join('content/systems', slug);
  const preview = buildSpecPreview(
    fs.readFileSync(path.join(directory, 'DESIGN.md'), 'utf8'),
    fs.readFileSync(path.join(directory, 'tokens.json'), 'utf8'),
    '',
  );
  expect(preview.typeScale.filter((type) => type.family === family).length).toBeGreaterThan(0);
});
