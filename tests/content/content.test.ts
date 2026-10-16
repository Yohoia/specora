import { FIXTURE_CONTENT_ROOT } from '../fixtures/content-root';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it, expect, afterEach, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { unzipSync } from 'fflate';
import {
  getSystemContent,
  listSystems,
  publicManifest,
  validateBundle,
  safeFile,
  checksum,
} from '../../src/lib/content/node';
const temp: string[] = [];
let exported: string;
beforeAll(() => {
  exported = fs.mkdtempSync(path.join(os.tmpdir(), 'specora-exports-'));
  fs.cpSync('tests/fixtures/systems/linear', path.join(exported, 'content/systems/linear'), {
    recursive: true,
  });
  fs.mkdirSync(path.join(exported, 'public'));
  const result = spawnSync(
    process.execPath,
    [path.resolve('node_modules/tsx/dist/cli.mjs'), path.resolve('scripts/prepare-content.ts')],
    { cwd: exported, encoding: 'utf8' },
  );
  expect(result.status, result.stderr).toBe(0);
});
afterAll(() => fs.rmSync(exported, { recursive: true, force: true }));
function fixture() {
  const p = fs.mkdtempSync(path.join(os.tmpdir(), 'specora-test-'));
  temp.push(p);
  fs.cpSync('tests/fixtures/systems/linear', path.join(p, 'linear'), {
    recursive: true,
  });
  return p;
}
afterEach(() => temp.splice(0).forEach((p) => fs.rmSync(p, { recursive: true, force: true })));
describe('flat content boundary', () => {
  it('reads the article and source files directly from the brand directory', () => {
    const content = getSystemContent('linear', FIXTURE_CONTENT_ROOT);
    expect(content.directory).toBe(path.join(FIXTURE_CONTENT_ROOT, 'linear'));
    expect(
      content.artifacts.find((file) => file.path === content.manifest.primary_document)?.content,
    ).toBe(content.markdown);
    expect(listSystems(FIXTURE_CONTENT_ROOT)).toHaveLength(6);
  });
  it('never returns private files', () => {
    const content = getSystemContent('linear', FIXTURE_CONTENT_ROOT);
    expect(content.artifacts.every((file) => file.visibility === 'public')).toBe(true);
    expect(JSON.stringify(publicManifest(content.manifest))).not.toContain('evidence/notes');
  });
  it('embeds a configured local brand logo while supporting brands without a logo', () => {
    const root = fixture();
    expect(listSystems(root)[0].logo_data_url).toBeUndefined();
    const metadataPath = path.join(root, 'linear/system.json');
    const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
    metadata.logo = '/atlas/logos/linear.svg';
    fs.writeFileSync(metadataPath, JSON.stringify(metadata));
    expect(listSystems(root)[0].logo_data_url).toBe(
      `data:image/svg+xml;base64,${fs.readFileSync('public/atlas/logos/linear.svg').toString('base64')}`,
    );
  });
  it.each([
    '/atlas/logos/missing-brand.svg',
    'https://example.com/logo.svg',
    '/atlas/logos/../logo.svg',
  ])('rejects missing or non-local brand logos: %s', (logo) => {
    const root = fixture();
    const metadataPath = path.join(root, 'linear/system.json');
    const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
    fs.writeFileSync(metadataPath, JSON.stringify({ ...metadata, logo }));
    expect(() => getSystemContent('linear', root)).toThrow();
  });
  it('rejects tampering before rendering or publishing', () => {
    const root = fixture();
    const folder = path.join(root, 'linear');
    fs.appendFileSync(path.join(folder, 'DESIGN.md'), 'changed');
    expect(() => validateBundle(folder)).toThrow('integrity');
  });
  it('rejects missing source files instead of falling back to an old directory', () => {
    const root = fixture();
    fs.unlinkSync(path.join(root, 'linear/tokens.json'));
    expect(() => getSystemContent('linear', root)).toThrow();
  });
  it.each(['tokens.json', 'theme.css'])(
    'requires %s even when the manifest omits it',
    (filename) => {
      const root = fixture();
      const manifestPath = path.join(root, 'linear/manifest.json');
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      manifest.files = manifest.files.filter((file: { path: string }) => file.path !== filename);
      fs.writeFileSync(manifestPath, JSON.stringify(manifest));
      expect(() => getSystemContent('linear', root)).toThrow('Required public style artifact');
    },
  );
  it.each(['private', 'wrong-type', 'too-large'])(
    'rejects unreadable required style artifacts: %s',
    (reason) => {
      const root = fixture();
      const manifestPath = path.join(root, 'linear/manifest.json');
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      const file = manifest.files.find((file: { path: string }) => file.path === 'theme.css');
      if (reason === 'private') file.visibility = 'private';
      if (reason === 'wrong-type') file.media_type = 'application/octet-stream';
      if (reason === 'too-large') {
        const bytes = Buffer.alloc(1_000_001, ' ');
        fs.writeFileSync(path.join(root, 'linear/theme.css'), bytes);
        file.byte_size = bytes.length;
        file.sha256 = checksum(bytes);
      }
      fs.writeFileSync(manifestPath, JSON.stringify(manifest));
      expect(() => getSystemContent('linear', root)).toThrow('Required public style artifact');
    },
  );
  it('rejects metadata that disagrees with the brand directory', () => {
    const root = fixture();
    const metadataPath = path.join(root, 'linear/system.json');
    const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
    metadata.slug = 'another-brand';
    fs.writeFileSync(metadataPath, JSON.stringify(metadata));
    expect(() => getSystemContent('linear', root)).toThrow('identity mismatch');
  });
  it('rejects traversal and symlinks even within a valid directory', () => {
    const root = fixture();
    expect(() => safeFile(root, '../private.txt')).toThrow('Unsafe');
    fs.symlinkSync('/etc/hosts', path.join(root, 'link'));
    expect(() => safeFile(root, 'link')).toThrow('Symlink');
  });
  it('exports brand downloads without private evidence and preserves bytes', () => {
    const v = getSystemContent('linear', FIXTURE_CONTENT_ROOT);
    for (const f of v.artifacts)
      expect(fs.readFileSync(path.join(exported, 'public', f.url))).toEqual(
        fs.readFileSync(path.join(v.directory, f.path)),
      );
    expect(fs.existsSync(`${exported}/public/downloads/${v.system.slug}/evidence`)).toBe(false);
  });
  it('ZIP contains only public files and a filtered manifest', () => {
    const v = getSystemContent('linear', FIXTURE_CONTENT_ROOT);
    const zip = unzipSync(
      fs.readFileSync(`${exported}/public/downloads/${v.system.slug}/bundle.zip`),
    );
    expect(Object.keys(zip).sort()).toEqual(
      [...v.artifacts.map((f) => f.path), 'manifest.json'].sort(),
    );
    expect(Buffer.from(zip['manifest.json']).toString()).not.toContain('evidence/notes');
    for (const f of v.artifacts)
      expect(Buffer.from(zip[f.path])).toEqual(fs.readFileSync(path.join(v.directory, f.path)));
  });
});
