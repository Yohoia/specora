import { unified } from 'unified';
import remarkParse from 'remark-parse';
import { toString } from 'mdast-util-to-string';
// AST positions preserve source text and avoid treating headings inside code fences as chapters.
export function splitDocument(markdown: string) {
  const tree = unified().use(remarkParse).parse(markdown);
  const headings = tree.children.filter((n) => n.type === 'heading' && n.depth === 2);
  const intro = markdown.slice(0, headings[0]?.position?.start.offset ?? markdown.length);
  const sections = headings.map((h, i) => ({
    id: `section-${i}`,
    title: toString(h),
    text: markdown
      .slice(h.position!.end.offset, headings[i + 1]?.position?.start.offset ?? markdown.length)
      .trim(),
  }));
  return { intro, sections };
}
