import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { it, expect, afterEach } from 'vitest';
import { listMetadata, getSystemContent } from '../../src/lib/content/node';
const directories: string[] = [];
afterEach(() =>
  directories
    .splice(0)
    .forEach((directory) => fs.rmSync(directory, { recursive: true, force: true })),
);
function fixture() {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'specora-import-'));
  directories.push(cwd);
  const source = path.join(cwd, 'source');
  fs.cpSync('docs/architecture/examples/spec-bundle', source, { recursive: true });
  const args = [
    path.resolve('node_modules/tsx/dist/cli.mjs'),
    path.resolve('scripts/import-content.ts'),
    source,
  ];
  const run = (...flags: string[]) =>
    spawnSync(process.execPath, [...args, ...flags], { cwd, encoding: 'utf8' });
  return { cwd, source, run, root: path.join(cwd, 'content/systems') };
}
it('imports a flat brand directory and requires an explicit replacement for updates', () => {
  const { root, source, run } = fixture();
  const first = run();
  expect(first.status, first.stderr).toBe(0);
  const system = listMetadata(root)[0];
  expect(getSystemContent(system.slug, root).artifacts).toHaveLength(3);
  expect(fs.existsSync(path.join(root, system.slug, 'DESIGN.md'))).toBe(true);
  expect(run().stderr).toContain('Use --replace');
  const metadataPath = path.join(source, 'system.json');
  const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
  metadata.category = '更新后的分类';
  fs.writeFileSync(metadataPath, JSON.stringify(metadata));
  const update = run('--replace');
  expect(update.status, update.stderr).toBe(0);
  expect(listMetadata(root)[0].category).toBe('更新后的分类');
});
it('keeps the existing brand intact when replacement content fails validation', () => {
  const { root, source, run } = fixture();
  expect(run().status).toBe(0);
  const system = listMetadata(root)[0];
  const original = getSystemContent(system.slug, root).markdown;
  fs.appendFileSync(path.join(source, 'DESIGN.md'), 'tampered');
  expect(run('--replace').status).not.toBe(0);
  expect(getSystemContent(system.slug, root).markdown).toBe(original);
});
it('rejects a mismatch between source metadata and manifest before replacing files', () => {
  const { root, source, run } = fixture();
  expect(run().status).toBe(0);
  const metadataPath = path.join(source, 'system.json');
  const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
  metadata.name = 'Different brand';
  fs.writeFileSync(metadataPath, JSON.stringify(metadata));
  const update = run('--replace');
  expect(update.status).not.toBe(0);
  expect(update.stderr).toContain('identity mismatch');
  expect(listMetadata(root)[0].name).toBe('Example Studio');
});
