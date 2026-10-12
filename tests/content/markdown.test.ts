import { it, expect } from 'vitest';
import { splitDocument } from '../../src/lib/markdown';
it('keeps fenced headings in their original chapter and preserves arbitrary Markdown', () => {
  const source = '# Brand\n\nintro\n\n## Colors\n\n```md\n## Example\n```\n\n## Typography\n\nEnd';
  const result = splitDocument(source);
  expect(result.sections.map((s) => s.title)).toEqual(['Colors', 'Typography']);
  expect(result.sections[0].text).toBe('```md\n## Example\n```');
  expect(splitDocument('# Only intro').sections).toEqual([]);
});
