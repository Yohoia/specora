import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';
import { codeToHtml } from 'shiki';
import { getVersion, listSystems } from '@/lib/content';
import { splitDocument } from '@/lib/markdown';
import { Icon } from './icon';
import {
  DetailBack,
  Contents,
  Swatches,
  SpacingSamples,
  ComponentExamples,
  FilePanel,
  Related,
  EntryDocument,
} from './detail-controls';
function Markdown({ text }: { text: string }) {
  return (
    <ReactMarkdown
      components={{
        h1: ({ children }) => {
          if (typeof children !== 'string') return <h1>{children}</h1>;
          const title = children;
          const parts = title.split(/\s+—\s+/);
          return (
            <h1>
              {parts[0]}
              {parts[1] && <span>{parts[1]}</span>}
            </h1>
          );
        },
      }}
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeSanitize]}
    >
      {text}
    </ReactMarkdown>
  );
}
const fontFamily = (name: string) =>
  name === 'Manrope'
    ? 'var(--font-manrope),sans-serif'
    : name === 'Georgia'
      ? 'Georgia,serif'
      : name === 'Inter'
        ? 'var(--font-inter),Helvetica,sans-serif'
        : name === 'Geist'
          ? 'var(--font-geist),Helvetica,sans-serif'
          : 'Helvetica,Arial,sans-serif';
export async function SpecPage({ slug, version }: { slug: string; version?: string }) {
  const v = getVersion(slug, version);
  const { system, manifest, markdown, artifacts } = v;
  const { intro, sections } = splitDocument(markdown);
  const font = manifest.summary.font_families[0];
  const css = artifacts.find((a) => a.kind === 'stylesheet')?.content ?? '';
  const highlighted = await Promise.all(
    artifacts.map(async (f) => ({
      ...f,
      html:
        f.content === null
          ? null
          : await codeToHtml(f.content, {
              lang:
                f.media_type === 'text/css'
                  ? 'css'
                  : f.media_type === 'application/json'
                    ? 'json'
                    : f.media_type === 'text/markdown'
                      ? 'markdown'
                      : 'text',
              theme: 'github-light',
            }),
    })),
  );
  const extractedAt = manifest.extraction.extracted_at;
  const extractedTime = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(extractedAt));
  const title = intro.split('\n').find((line) => /^#\s/.test(line)) ?? `# ${system.name}`;
  return (
    <>
      <DetailBack slug={slug} />
      <div className="spec-layout">
        <EntryDocument>
          <div className="doc-intro">
            <div className="intro-markdown">
              <Markdown text={title} />
            </div>
            <div className="source-row">
              <a className="source mono" href={system.source_url} target="_blank" rel="noreferrer">
                {new URL(system.source_url).hostname}
                <Icon name="external" />
              </a>
              <time className="extraction-time mono" dateTime={extractedAt}>
                {extractedTime}
              </time>
            </div>
          </div>
          <Contents sections={sections.map(({ id, title }) => ({ id, title }))} />
          <div className="doc-sections">
            {sections.map((s) => {
              const firstBlock = s.text.split(/\n\s*\n/)[0];
              const remainingText = s.text
                .split(/\n\s*\n/)
                .slice(1)
                .join('\n\n');
              const colors =
                s.title === '色彩' &&
                /^\| 角色 \| 色值 \|\n\| --- \| --- \|\n(?:\| [^|\n]+ \| #[0-9a-f]{6} \|\n?)+$/i.test(
                  firstBlock,
                )
                  ? [...firstBlock.matchAll(/^\|\s*([^|\n]+)\s*\|\s*(#[0-9a-f]{6})\s*\|/gim)].map(
                      (m) => ({ role: m[1].trim(), hex: m[2] }),
                    )
                  : [];
              const fontSpec = s.title === '字体' && /^[^\n/]+ \/ Regular · Medium\n/.test(s.text);
              const spacings =
                s.title === '间距' && /^\d+(?:\s*\/\s*\d+)*\s*px$/.test(firstBlock)
                  ? firstBlock.replace(/px$/, '').split('/').map(Number)
                  : [];
              const primary =
                s.title === '组件'
                  ? s.text.match(
                      /主按钮：(#[0-9a-f]{6}) 背景，(#[0-9a-f]{6}) 文字，(\d+)px 圆角。/i,
                    )
                  : null;
              return (
                <section key={s.id} id={s.id} className="doc-section">
                  <h2>
                    <span className="section-number mono">
                      {String(sections.indexOf(s) + 1).padStart(2, '0')}
                    </span>
                    {s.title === '字体' ? '字体与层级' : s.title}
                  </h2>
                  {colors.length ? (
                    <>
                      <Swatches colors={colors} />
                      {remainingText && <Markdown text={remainingText} />}
                    </>
                  ) : fontSpec ? (
                    <>
                      <div className="font-proof">
                        <div className="large" style={{ fontFamily: fontFamily(font) }}>
                          Aa Bb 012
                        </div>
                        <div className="font-family">
                          <b>{s.text.split('\n')[0].split('/')[0].trim()}</b>
                          <span>{s.text.split('\n')[0].split('/').slice(1).join('/').trim()}</span>
                        </div>
                      </div>
                      <Markdown text={s.text.split('\n').slice(1).join('\n')} />
                    </>
                  ) : spacings.length ? (
                    <>
                      <SpacingSamples values={spacings} />
                      <Markdown text={remainingText} />
                    </>
                  ) : primary ? (
                    <>
                      <ComponentExamples
                        accent={primary[1]}
                        text={primary[2]}
                        radius={Number(primary[3])}
                        primaryCss={css.match(/\.button-primary\s*\{[^}]+\}/)?.[0] ?? css}
                      />
                      <div className="component-rules">
                        <Markdown text={s.text} />
                      </div>
                    </>
                  ) : (
                    <Markdown text={s.text} />
                  )}
                </section>
              );
            })}
          </div>
          <Related systems={listSystems()} slug={slug} />
        </EntryDocument>
        <FilePanel artifacts={highlighted} bundleUrl={`/downloads/${slug}/${v.id}/bundle.zip`} />
      </div>
    </>
  );
}
