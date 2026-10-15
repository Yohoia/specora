import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { getSystemContent } from '../../src/lib/content/server';
import { SpecPage } from '../../src/components/spec/SpecPage';

it('renders the brand overview and the reference sections in order', async () => {
  const content = getSystemContent('linear');
  const html = renderToStaticMarkup(await SpecPage({ slug: 'linear' }));
  const headings = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((match) =>
    match[1].replaceAll('&amp;', '&'),
  );

  expect(html.match(/<section\b/g) ?? []).toHaveLength(5);
  expect(headings).toEqual(['Color Palette', 'Typography', 'Spacing & Shape', 'Guidelines']);
  expect(html).toContain(`<h1 id="spec-reference-title">${content.system.name}</h1>`);
  expect(html).toContain(content.manifest.summary.description);
  expect(html).toContain(`href="${content.system.source_url}"`);
  expect(html).toContain('#5E6AD2');
  expect(html).toContain('此规范未记录阴影参数。');
  expect(html).not.toContain('Figma’s sampled public language');
});

it('renders four file formats and no previous or next links inside the specification', async () => {
  const html = renderToStaticMarkup(await SpecPage({ slug: 'linear' }));

  for (const label of ['DESIGN.md', 'Tailwind v4', 'CSS Variables', 'Design Tokens']) {
    expect(html).toContain(label);
  }
  expect(html).toContain('Compact');
  expect(html).toContain('Extended');
  expect(html).toContain('原始文件');
  expect(html).not.toContain('浏览其他规范');
  expect(html).not.toContain('上一个');
  expect(html).not.toContain('下一个');
});

it('links source exports directly under the brand download directory', async () => {
  const html = renderToStaticMarkup(await SpecPage({ slug: 'linear' }));
  // Source URLs are passed to the client workspace; assert them at the boundary.
  const content = getSystemContent('linear');
  expect(content.artifacts.map((file) => file.url)).toEqual([
    '/downloads/linear/DESIGN.md',
    '/downloads/linear/theme.css',
    '/downloads/linear/tokens.json',
  ]);
  expect(html).toContain('#5E6AD2');
});

vi.mock('../../src/lib/content/server', async () => {
  const actual = await import('../../src/lib/content/node');
  const { FIXTURE_CONTENT_ROOT } = await import('../fixtures/content-root');
  return {
    ...actual,
    getSystemContent: (slug: string, root = FIXTURE_CONTENT_ROOT) =>
      actual.getSystemContent(slug, root),
  };
});
