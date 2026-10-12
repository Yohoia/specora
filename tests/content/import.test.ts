import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { it, expect, afterEach } from 'vitest';
import { listMetadata, getVersion } from '../../src/lib/content';
const directories: string[] = [];
afterEach(() =>
  directories.splice(0).forEach((p) => fs.rmSync(p, { recursive: true, force: true })),
);
function run(publish: boolean) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'specora-import-'));
  directories.push(cwd);
  const args = [
    path.resolve('node_modules/tsx/dist/cli.mjs'),
    path.resolve('scripts/import-content.ts'),
    path.resolve('docs/architecture/examples/spec-bundle'),
    '--category=设计工具',
    ...(publish ? ['--publish'] : []),
  ];
  return { cwd, args, result: spawnSync(process.execPath, args, { cwd, encoding: 'utf8' }) };
}
it('imports a complete package and refuses to overwrite an immutable version', () => {
  const { cwd, args, result } = run(true);
  expect(result.status, result.stderr).toBe(0);
  const root = path.join(cwd, 'content/systems');
  const s = listMetadata(root)[0];
  expect(getVersion(s.slug, undefined, root).artifacts).toHaveLength(3);
  const second = spawnSync(process.execPath, args, { cwd, encoding: 'utf8' });
  expect(second.status).not.toBe(0);
  expect(second.stderr).toContain('cannot be overwritten');
  expect(listMetadata(root)[0].current_version).toBe(s.current_version);
});
it('keeps a first import unpublished by default', () => {
  const { cwd, result } = run(false);
  expect(result.status, result.stderr).toBe(0);
  expect(listMetadata(path.join(cwd, 'content/systems'))).toEqual([]);
  expect(
    fs.existsSync(
      path.join(
        cwd,
        'content/systems/example-studio-website/versions/9a9939a0-858a-4a7c-9d90-5942070d467e/manifest.json',
      ),
    ),
  ).toBe(true);
});
