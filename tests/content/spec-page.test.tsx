import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';
import * as content from '../../src/lib/content';
import { SpecPage } from '../../src/components/spec-page';

const original = content.getVersion('linear-website');
afterEach(() => vi.restoreAllMocks());

it.each([
  '# Brand\n\nImportant preface.\n\n- Keep this list\n\n## Rules\n\nRules remain.',
  '# Brand\n\nImportant preface.\n\n- Keep this list',
])('renders the complete introduction with and without chapters', async (markdown) => {
  vi.spyOn(content, 'getVersion').mockReturnValue({ ...original, markdown });
  const html = renderToStaticMarkup(await SpecPage({ slug: 'linear-website' }));
  const article = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  expect(article).toContain('Important preface.');
  expect(article).toContain('<li>Keep this list</li>');
  if (markdown.includes('## Rules')) expect(article).toContain('Rules remain.');
});

it('does not offer to copy a primary button stylesheet when no CSS was supplied', async () => {
  vi.spyOn(content, 'getVersion').mockReturnValue({
    ...original,
    artifacts: original.artifacts.filter((file) => file.kind !== 'stylesheet'),
  });
  const html = renderToStaticMarkup(await SpecPage({ slug: 'linear-website' }));
  expect(html).toMatch(/<button[^>]*disabled=""[^>]*>主按钮<\/button>/);
  expect(html).toContain('未提供可复制的主按钮 CSS');
});
