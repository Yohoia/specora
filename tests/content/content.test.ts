import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it, expect, afterEach, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { unzipSync } from 'fflate';
import {
  getVersion,
  listSystems,
  listMetadata,
  publicManifest,
  validateBundle,
  safeFile,
} from '../../src/lib/content';
const temp: string[] = [];
let exported: string;
beforeAll(() => {
  exported = fs.mkdtempSync(path.join(os.tmpdir(), 'specora-exports-'));
  fs.cpSync(
    'content/systems/linear-website',
    path.join(exported, 'content/systems/linear-website'),
    {
      recursive: true,
    },
  );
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
  fs.cpSync('content/systems/linear-website', path.join(p, 'linear-website'), { recursive: true });
  return p;
}
afterEach(() => temp.splice(0).forEach((p) => fs.rmSync(p, { recursive: true, force: true })));
describe('published content boundary', () => {
  it('retains history and binds article, preview, and file bytes to one version', () => {
    const current = getVersion('linear-website');
    const old = getVersion('linear-website', current.system.published_versions[0]);
    expect(old.id).not.toBe(current.id);
    expect(old.markdown).not.toBe(current.markdown);
    expect(
      current.artifacts.find((f) => f.path === current.manifest.primary_document)?.content,
    ).toBe(current.markdown);
    expect(listSystems()).toHaveLength(6);
  });
  it('never reads unlisted drafts or returns private files', () => {
    expect(() => getVersion('linear-website', 'draft-not-published')).toThrow('Unpublished');
    const v = getVersion('linear-website');
    expect(v.artifacts.every((a) => a.visibility === 'public')).toBe(true);
    expect(JSON.stringify(publicManifest(v.manifest))).not.toContain('evidence/notes');
  });
  it('rejects tampering before rendering or publishing', () => {
    const root = fixture();
    const s = listMetadata(root)[0];
    const folder = path.join(root, s.slug, 'versions', s.current_version);
    fs.appendFileSync(path.join(folder, 'DESIGN.md'), 'changed');
    expect(() => validateBundle(folder)).toThrow('integrity');
  });
  it('rejects current pointers outside the published whitelist', () => {
    const root = fixture();
    const p = path.join(root, 'linear-website/system.json');
    const s = JSON.parse(fs.readFileSync(p, 'utf8'));
    s.current_version = 'draft-not-published';
    fs.writeFileSync(p, JSON.stringify(s));
    expect(() => listMetadata(root)).toThrow('Current version');
  });
  it('rejects traversal and symlinks even within a valid directory', () => {
    const root = fixture();
    expect(() => safeFile(root, '../private.txt')).toThrow('Unsafe');
    fs.symlinkSync('/etc/hosts', path.join(root, 'link'));
    expect(() => safeFile(root, 'link')).toThrow('Symlink');
  });
  it('exports downloads without draft or private evidence and preserves hashes', () => {
    const v = getVersion('linear-website');
    for (const f of v.artifacts)
      expect(fs.readFileSync(path.join(exported, 'public', f.url))).toEqual(
        fs.readFileSync(path.join(v.directory, f.path)),
      );
    expect(fs.existsSync(`${exported}/public/downloads/${v.system.slug}/draft-not-published`)).toBe(
      false,
    );
    expect(fs.existsSync(`${exported}/public/downloads/${v.system.slug}/${v.id}/evidence`)).toBe(
      false,
    );
  });
  it('ZIP contains only public files and a filtered manifest', () => {
    const v = getVersion('linear-website');
    const zip = unzipSync(
      fs.readFileSync(`${exported}/public/downloads/${v.system.slug}/${v.id}/bundle.zip`),
    );
    expect(Object.keys(zip).sort()).toEqual(
      [...v.artifacts.map((f) => f.path), 'manifest.json'].sort(),
    );
    expect(Buffer.from(zip['manifest.json']).toString()).not.toContain('evidence/notes');
    for (const f of v.artifacts)
      expect(Buffer.from(zip[f.path])).toEqual(fs.readFileSync(path.join(v.directory, f.path)));
  });
});
