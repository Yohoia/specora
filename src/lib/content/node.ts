// Shared Node filesystem implementation for content scripts, tests, and the guarded Next server entry.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { parseTokens } from '../spec/tokens';
import {
  idSchema,
  manifestSchema,
  systemSchema,
  type System,
  type Manifest,
  type Artifact,
  type Summary,
} from './schema';
export const CONTENT_ROOT = path.join(process.cwd(), 'content/systems');
export const checksum = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');
export function safeFile(root: string, relative: string) {
  if (
    !relative ||
    relative.includes('\\') ||
    relative.split('/').some((p) => p === '..' || p === '.' || !p) ||
    path.isAbsolute(relative) ||
    /[?#\x00-\x1f]/.test(relative)
  )
    throw new Error(`Unsafe content path: ${relative}`);
  let current = root;
  if (fs.lstatSync(current).isSymbolicLink())
    throw new Error('Symlink content root is not allowed');
  for (const part of relative.split('/')) {
    current = path.join(current, part);
    if (fs.lstatSync(current).isSymbolicLink())
      throw new Error(`Symlink is not allowed: ${relative}`);
  }
  return current;
}
export function validateBundle(directory: string): Manifest {
  const manifest = manifestSchema.parse(
    JSON.parse(fs.readFileSync(safeFile(directory, 'manifest.json'), 'utf8')),
  );
  const seen = new Set<string>();
  for (const file of manifest.files) {
    // These top-level names belong to generated metadata/ZIPs or conflict with
    // the ZIP library's object dictionaries, including when used as directories.
    if (
      seen.has(file.path) ||
      ['system.json', 'manifest.json', 'bundle.zip', '__proto__'].includes(
        file.path.split('/')[0].toLowerCase(),
      )
    )
      throw new Error(`Duplicate/reserved file: ${file.path}`);
    seen.add(file.path);
    const bytes = fs.readFileSync(safeFile(directory, file.path));
    if (bytes.length !== file.byte_size || checksum(bytes) !== file.sha256)
      throw new Error(`File integrity mismatch: ${file.path}`);
  }
  const primary = manifest.files.find((f) => f.path === manifest.primary_document);
  if (
    !primary ||
    primary.visibility !== 'public' ||
    primary.kind !== 'document' ||
    primary.media_type !== 'text/markdown' ||
    primary.byte_size > 1_000_000
  )
    throw new Error('Primary Markdown must be public and smaller than 1 MB');
  for (const [filename, kind, mediaType, maxBytes] of [
    ['tokens.json', 'tokens', 'application/json', 5_000_000],
    ['theme.css', 'stylesheet', 'text/css', 1_000_000],
  ] as const) {
    const file = manifest.files.find((entry) => entry.path === filename);
    if (
      !file ||
      file.visibility !== 'public' ||
      file.kind !== kind ||
      file.media_type !== mediaType ||
      file.byte_size > maxBytes
    )
      throw new Error(`Required public style artifact is missing or unreadable: ${filename}`);
  }
  // Use the same semantic parser as the detail preview before imports can replace content.
  parseTokens(fs.readFileSync(safeFile(directory, 'tokens.json'), 'utf8'));
  return manifest;
}
export function listMetadata(root = CONTENT_ROOT): System[] {
  // An empty checkout needs no placeholder file or pre-created content directory.
  if (!fs.existsSync(root)) return [];
  return fs
    .readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(root, d.name, 'system.json')))
    .map((d) => {
      idSchema.parse(d.name);
      const s = systemSchema.parse(
        JSON.parse(fs.readFileSync(safeFile(root, `${d.name}/system.json`), 'utf8')),
      );
      if (s.slug !== d.name) throw new Error(`System directory mismatch: ${d.name}`);
      return s;
    })
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.name.localeCompare(b.name));
}
export function getSystemContent(slug: string, root = CONTENT_ROOT) {
  idSchema.parse(slug);
  const system = systemSchema.parse(
    JSON.parse(fs.readFileSync(safeFile(root, `${slug}/system.json`), 'utf8')),
  );
  const directory = safeFile(root, slug);
  const manifest = validateBundle(directory);
  if (
    system.slug !== slug ||
    Object.keys(manifest.system).some(
      (k) => manifest.system[k as keyof Manifest['system']] !== system[k as keyof System],
    )
  )
    throw new Error(`Bundle identity mismatch: ${slug}`);
  if (system.artwork) {
    const poster = safeFile(path.join(process.cwd(), 'public'), system.artwork.image.slice(1));
    if (!fs.statSync(poster).isFile()) throw new Error(`Poster must be a file: ${slug}`);
  }
  // Embed the small local mark so source and destination stamps paint together.
  let logo_data_url: string | undefined;
  if (system.logo) {
    const logo = safeFile(path.join(process.cwd(), 'public'), system.logo.slice(1));
    const stat = fs.statSync(logo);
    if (!stat.isFile() || stat.size > 20_000)
      throw new Error(`Brand logo must be a file smaller than 20 KB: ${slug}`);
    const mime = system.logo.endsWith('.svg')
      ? 'image/svg+xml'
      : `image/${path.extname(logo).slice(1)}`;
    logo_data_url = `data:${mime};base64,${fs.readFileSync(logo).toString('base64')}`;
  }
  const artifacts: Artifact[] = manifest.files
    .filter((f) => f.visibility === 'public')
    .map((f) => ({
      ...f,
      content:
        (f.media_type.startsWith('text/') || f.media_type === 'application/json') &&
        f.byte_size <= (f.kind === 'tokens' ? 5_000_000 : 1_000_000)
          ? fs.readFileSync(safeFile(directory, f.path), 'utf8')
          : null,
      url: `/downloads/${slug}/${f.path.split('/').map(encodeURIComponent).join('/')}`,
    }));
  const markdown = artifacts.find((a) => a.path === manifest.primary_document)!.content!;
  return { system, manifest, artifacts, markdown, directory, logo_data_url };
}
export function listSystems(root = CONTENT_ROOT): Summary[] {
  return listMetadata(root).map((s) => {
    const v = getSystemContent(s.slug, root);
    return { ...s, summary: v.manifest.summary, logo_data_url: v.logo_data_url };
  });
}
export function publicManifest(manifest: Manifest) {
  return { ...manifest, files: manifest.files.filter((f) => f.visibility === 'public') };
}
