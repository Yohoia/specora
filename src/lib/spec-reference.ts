import { toString } from 'mdast-util-to-string';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { z } from 'zod';
import { normalizeExtractedTokens } from './extracted-tokens';

const tokensSchema = z.object({
  name: z.string().min(1),
  colors: z.record(z.string().min(1), z.string().regex(/^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i)),
  typography: z.object({
    family: z.string().min(1),
    weights: z.array(z.number().int().positive()),
    scale: z.array(z.number().positive()),
  }),
  spacing: z.array(z.number()),
  radius: z.record(
    z.string().min(1),
    z.union([z.number().nonnegative(), z.string().regex(/^\d+(?:\.\d+)?%$/)]),
  ),
  shadows: z.array(z.object({ name: z.string(), value: z.string() })).optional(),
  fonts: z.array(z.object({ family: z.string(), weights: z.array(z.number()) })).optional(),
});

type Tokens = z.infer<typeof tokensSchema>;
const markdownParser = unified().use(remarkParse).use(remarkGfm);
type Document = ReturnType<typeof markdownParser.parse>;
type DocumentNode = Document['children'][number];

export type SpecPreviewData = {
  description: string;
  colors: { group: string; items: { name: string; hex: string }[] }[];
  typeScale: { name: string; size: number; weight: number }[];
  fonts: { family: string; weights: number[] }[];
  spacing: number[];
  radius: { name: string; value: number | string }[];
  shadows?: { name: string; value: string }[];
  doRules: string[];
  dontRules: string[];
};

export type SpecExport = {
  id: 'design' | 'tailwind' | 'css' | 'tokens';
  label: string;
  filename: string;
  mimeType: string;
  compact?: string;
  extended: string;
  sourcePath?: string;
  compactSourcePath?: string;
};

function readTokens(content: string): Tokens {
  const input = JSON.parse(content);
  return tokensSchema.parse(
    input && 'color' in input && 'font' in input ? normalizeExtractedTokens(input) : input,
  );
}

function sectionNodes(document: Document, titles: string[]): DocumentNode[] {
  const headings = document.children.filter((node) => node.type === 'heading' && node.depth === 2);
  const start = headings.find((node) => titles.includes(toString(node).trim().toLowerCase()));
  if (!start) return [];
  const first = document.children.indexOf(start) + 1;
  const next = document.children.findIndex(
    (node, index) => index >= first && node.type === 'heading' && node.depth === 2,
  );
  return document.children.slice(first, next < 0 ? undefined : next);
}

function typeScaleFrom(document: Document): SpecPreviewData['typeScale'] {
  const nodes = sectionNodes(document, [
    '字体',
    '字体与层级',
    'typography',
    'type',
    'tokens — typography',
  ]);
  const table = nodes.find((node) => node.type === 'table');
  if (!table || table.type !== 'table') return [];
  const headers =
    table.children[0]?.children.map((cell) => toString(cell).trim().toLowerCase()) ?? [];
  const labelColumn = headers.findIndex((value) =>
    ['层级', '用途', 'role', 'level'].includes(value),
  );
  const sizeColumn = headers.findIndex((value) => ['字号', 'size', 'font size'].includes(value));
  const weightColumn = headers.findIndex((value) =>
    ['字重', 'weight', 'font weight'].includes(value),
  );
  if ([labelColumn, sizeColumn, weightColumn].some((index) => index < 0)) return [];
  return table.children.slice(1).flatMap((row) => {
    const name = toString(row.children[labelColumn] ?? '').trim();
    const size = /^([\d.]+)px$/i.exec(toString(row.children[sizeColumn] ?? '').trim());
    const weight = Number(toString(row.children[weightColumn] ?? '').trim());
    if (!name || !size || !Number.isFinite(weight) || weight <= 0) return [];
    const fontSize = Number(size[1]);
    return Number.isFinite(fontSize) && fontSize > 0 ? [{ name, size: fontSize, weight }] : [];
  });
}

function guidelinesFrom(document: Document): { doRules: string[]; dontRules: string[] } {
  const nodes = sectionNodes(document, [
    '使用原则',
    'guidelines',
    'usage principles',
    "do's and don'ts",
  ]);
  const positive: string[] = [];
  const negative: string[] = [];
  let explicitGroup: 'positive' | 'negative' | null = null;
  for (const node of nodes) {
    if (node.type === 'heading' && node.depth === 3) {
      const title = toString(node).trim().toLowerCase();
      explicitGroup = ['do not', "don't", '避免', '禁忌'].includes(title) ? 'negative' : 'positive';
    }
    if (node.type !== 'list') continue;
    for (const item of node.children) {
      const text = toString(item).trim();
      if (!text) continue;
      const destination =
        explicitGroup ??
        (/^(?:不要|避免|禁止|do not\b|don't\b|never\b)/i.test(text) ? 'negative' : 'positive');
      (destination === 'negative' ? negative : positive).push(text);
    }
  }
  return { doRules: positive, dontRules: negative };
}

function colorGroups(tokens: Tokens): SpecPreviewData['colors'] {
  const entries = Object.entries(tokens.colors).map(([name, hex]) => ({ name, hex }));
  return [
    { group: '基础', items: entries.filter((entry) => entry.name !== '强调') },
    { group: '强调', items: entries.filter((entry) => entry.name === '强调') },
  ].filter((group) => group.items.length > 0);
}

export function buildSpecPreview(
  markdown: string,
  tokensContent: string,
  description: string,
): SpecPreviewData {
  const tokens = readTokens(tokensContent);
  const document = markdownParser.parse(markdown);
  return {
    description,
    colors: colorGroups(tokens),
    typeScale: typeScaleFrom(document),
    fonts: tokens.fonts ?? [
      { family: tokens.typography.family, weights: tokens.typography.weights },
    ],
    spacing: tokens.spacing,
    radius: Object.entries(tokens.radius).map(([name, value]) => ({ name, value })),
    ...(tokens.shadows?.length ? { shadows: tokens.shadows } : {}),
    ...guidelinesFrom(document),
  };
}

const roleNames: Record<string, string> = {
  背景: 'background',
  画布: 'canvas',
  文字: 'text',
  辅助: 'secondary',
  强调: 'accent',
  反白: 'inverse',
  边界: 'border',
};

function cssFontFamily(value: string) {
  return JSON.stringify(value).replace(/</g, '\\3c ');
}

function cssDeclarations(tokens: Tokens, prefix: string): string[] {
  const colors = Object.entries(tokens.colors).map(
    ([role, value], index) => `--color-${roleNames[role] ?? `token-${index + 1}`}: ${value};`,
  );
  return [
    ...colors,
    `--font-primary: ${cssFontFamily(tokens.typography.family)};`,
    ...tokens.typography.scale.map((size, index) => `--text-${index + 1}: ${size}px;`),
    ...tokens.spacing.map((space, index) => `--spacing-${index + 1}: ${space}px;`),
    ...Object.entries(tokens.radius).map(
      ([name, radius], index) =>
        `--radius-${/^[a-z][a-z0-9-]*$/i.test(name) ? name : `token-${index + 1}`}: ${typeof radius === 'number' ? `${radius}px` : radius};`,
    ),
  ].map((declaration) => `${prefix}${declaration}`);
}

function compactMarkdown(markdown: string, tokens: Tokens): string {
  const document = markdownParser.parse(markdown);
  const title = document.children.find((node) => node.type === 'heading' && node.depth === 1);
  const preview = buildSpecPreview(markdown, JSON.stringify(tokens), '');
  const lines = [
    `# ${title ? toString(title) : tokens.name}`,
    '',
    '## 色彩',
    ...Object.entries(tokens.colors).map(([role, value]) => `- ${role}: ${value}`),
    '',
    '## 字体',
    `- 字族: ${tokens.typography.family}`,
    `- 字重: ${tokens.typography.weights.join(', ')}`,
    ...preview.typeScale.map((row) => `- ${row.name}: ${row.size}px / ${row.weight}`),
    '',
    '## 间距',
    tokens.spacing.map((value) => `${value}px`).join(' / '),
    '',
    '## 圆角',
    ...Object.entries(tokens.radius).map(
      ([name, value]) => `- ${name}: ${typeof value === 'number' ? `${value}px` : value}`,
    ),
  ];
  if (preview.doRules.length || preview.dontRules.length) {
    lines.push(
      '',
      '## 使用原则',
      ...preview.doRules.map((text) => `- ${text}`),
      ...preview.dontRules.map((text) => `- ${text}`),
    );
  }
  return lines.join('\n') + '\n';
}

export function buildSpecExports(
  markdown: string,
  sourceCss: string,
  tokensContent: string,
  supplied: {
    compactMarkdown?: string;
    tailwindCss?: string;
  } = {},
): SpecExport[] {
  const tokens = readTokens(tokensContent);
  const declarations = cssDeclarations(tokens, '  ');
  const tailwindExtended = `@theme {\n${declarations.join('\n')}\n}\n`;
  return [
    {
      id: 'design',
      label: 'DESIGN.md',
      filename: 'DESIGN.md',
      mimeType: 'text/markdown',
      compact: supplied.compactMarkdown ?? compactMarkdown(markdown, tokens),
      extended: markdown,
      sourcePath: 'DESIGN.md',
      ...(supplied.compactMarkdown !== undefined ? { compactSourcePath: 'DESIGN.compact.md' } : {}),
    },
    {
      id: 'tailwind',
      label: 'Tailwind v4',
      filename: 'tailwind.css',
      mimeType: 'text/css',
      extended: supplied.tailwindCss ?? tailwindExtended,
      ...(supplied.tailwindCss !== undefined ? { sourcePath: 'tailwind.css' } : {}),
    },
    {
      id: 'css',
      label: 'CSS Variables',
      filename: 'theme.css',
      mimeType: 'text/css',
      extended: sourceCss,
      sourcePath: 'theme.css',
    },
    {
      id: 'tokens',
      label: 'Design Tokens',
      filename: 'tokens.json',
      mimeType: 'application/json',
      extended: tokensContent,
      sourcePath: 'tokens.json',
    },
  ];
}
