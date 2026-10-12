import { z } from 'zod';
export const idSchema = z.string().regex(/^[a-z0-9][a-z0-9-]{0,100}$/);
const hex = z.string().regex(/^#[0-9a-f]{6}$/i);
const webUrl = z.url().refine((v) => /^https?:\/\//.test(v), 'Only HTTP(S) sources are allowed');
export const fileSchema = z.object({
  path: z.string().min(1),
  kind: z.enum(['document', 'tokens', 'stylesheet', 'component', 'asset', 'evidence']),
  title: z.string().min(1),
  visibility: z.enum(['public', 'private']),
  media_type: z.string().min(1),
  byte_size: z.number().int().nonnegative(),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
});
export const manifestSchema = z.object({
  schema_version: z.literal(1),
  system: z.object({
    slug: idSchema,
    brand_slug: idSchema,
    name: z.string().min(1),
    source_url: webUrl,
    scope: z.string().min(1),
  }),
  extraction: z.object({
    run_id: idSchema,
    extracted_at: z.iso.datetime(),
    skill: z.object({ name: z.string(), version: z.string().nullable() }),
  }),
  primary_document: z.string(),
  summary: z.object({
    description: z.string(),
    palette: z.array(hex).min(1).max(12),
    font_families: z.array(z.string()).min(1),
    tags: z.array(z.string()),
    tone: z.string().optional(),
    preview: z.object({ background: hex, foreground: hex, accent: hex }).optional(),
  }),
  files: z.array(fileSchema).min(1),
});
export const systemSchema = z
  .object({
    slug: idSchema,
    brand_slug: idSchema,
    name: z.string().min(1),
    source_url: webUrl,
    scope: z.string().min(1),
    category: z.string().min(1),
    order: z.number().optional(),
    current_version: idSchema,
    published_versions: z.array(idSchema).min(1),
  })
  .refine(
    (s) => s.published_versions.includes(s.current_version),
    'Current version must be published',
  )
  .refine(
    (s) => new Set(s.published_versions).size === s.published_versions.length,
    'Duplicate published versions',
  );
export type System = z.infer<typeof systemSchema>;
export type Manifest = z.infer<typeof manifestSchema>;
export type Artifact = z.infer<typeof fileSchema> & { content: string | null; url: string };
export type Summary = System & { version: string; summary: Manifest['summary'] };
