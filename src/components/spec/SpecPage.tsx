import { codeToHtml } from 'shiki';
import { getSystemContent } from '@/lib/content/server';
import { buildSpecExports, buildSpecPreview } from '@/lib/spec/reference';
import { SpecReferencePanel } from './SpecReferencePanel';
import { SpecReferenceWorkspace, type SpecFile } from './SpecReferenceWorkspace';

export async function SpecPage({ slug }: { slug: string }) {
  const { system, manifest, markdown, artifacts } = getSystemContent(slug);
  const tokens = artifacts.find((file) => file.path === 'tokens.json')?.content;
  const css = artifacts.find((file) => file.path === 'theme.css')?.content;

  if (!tokens || css === null || css === undefined) {
    throw new Error(`Missing public style artifacts for ${slug}`);
  }

  const preview = buildSpecPreview(markdown, tokens, manifest.summary.description);
  const exports = buildSpecExports(markdown, css, tokens, {
    compactMarkdown:
      artifacts.find((file) => file.path === 'DESIGN.compact.md')?.content ?? undefined,
    tailwindCss: artifacts.find((file) => file.path === 'tailwind.css')?.content ?? undefined,
  });
  const files: SpecFile[] = await Promise.all(
    exports.map(async (file) => {
      const language =
        file.mimeType === 'text/markdown'
          ? 'markdown'
          : file.mimeType === 'application/json'
            ? 'json'
            : 'css';
      const highlight = (content: string) =>
        content.length > 100_000
          ? Promise.resolve(
              `<pre class="shiki github-light"><code>${content.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</code></pre>`,
            )
          : codeToHtml(content, { lang: language, theme: 'github-light' });
      const [compactHtml, extendedHtml] = await Promise.all([
        file.compact === undefined ? undefined : highlight(file.compact),
        highlight(file.extended),
      ]);
      return {
        id: file.id,
        label: file.label,
        filename: file.filename,
        mimeType: file.mimeType,
        compact:
          file.compact === undefined ? undefined : { content: file.compact, html: compactHtml! },
        extended: { content: file.extended, html: extendedHtml },
        sourceUrl: artifacts.find((artifact) => artifact.path === file.sourcePath)?.url,
        compactSourceUrl: artifacts.find((artifact) => artifact.path === file.compactSourcePath)
          ?.url,
        compactFilename: file.compactSourcePath?.split('/').at(-1),
      };
    }),
  );

  return (
    <SpecReferenceWorkspace files={files}>
      <SpecReferencePanel
        name={system.name}
        sourceUrl={system.source_url}
        intro={manifest.summary.tone}
        preview={preview}
      />
    </SpecReferenceWorkspace>
  );
}
