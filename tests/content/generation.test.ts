import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { afterEach, expect, it } from 'vitest';
import { checksum, validateBundle, listSystems } from '../../src/lib/content';

const workspaces: string[] = [];
afterEach(() =>
  workspaces.splice(0).forEach((dir) => fs.rmSync(dir, { recursive: true, force: true })),
);

it.each([
  'system.json/readme.txt',
  'bundle.zip/readme.txt',
  'Bundle.zip/readme.txt',
  '__proto__',
  '__PROTO__',
  '__proto__/readme.txt',
])('rejects the reserved artifact %s consistently before changing exports', (filename) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'specora-generation-'));
  workspaces.push(cwd);
  fs.cpSync(
    'tests/fixtures/systems/linear-website',
    path.join(cwd, 'content/systems/linear-website'),
    {
      recursive: true,
    },
  );
  const directory = path.join(cwd, 'content/systems/linear-website');
  const bytes = Buffer.from('Public attachment\n');
  if (!filename.startsWith('system.json/')) {
    fs.mkdirSync(path.dirname(path.join(directory, filename)), { recursive: true });
    fs.writeFileSync(path.join(directory, filename), bytes);
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(directory, 'manifest.json'), 'utf8'));
  manifest.files.push({
    path: filename,
    kind: 'asset',
    title: 'Attachment',
    visibility: 'public',
    media_type: 'text/plain',
    byte_size: bytes.length,
    sha256: checksum(bytes),
  });
  fs.writeFileSync(path.join(directory, 'manifest.json'), JSON.stringify(manifest));
  fs.mkdirSync(path.join(cwd, 'public/downloads'), { recursive: true });
  const sentinel = path.join(cwd, 'public/downloads/keep.txt');
  fs.writeFileSync(sentinel, 'previous export');
  expect(() => validateBundle(directory)).toThrow('reserved file');
  for (const args of [['--check'], []]) {
    const result = spawnSync(
      process.execPath,
      [
        path.resolve('node_modules/tsx/dist/cli.mjs'),
        path.resolve('scripts/prepare-content.ts'),
        ...args,
      ],
      { cwd, encoding: 'utf8' },
    );
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('reserved file');
    expect(fs.readFileSync(sentinel, 'utf8')).toBe('previous export');
  }
});

it('builds an empty download directory and removes stale cards when content is cleared', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'specora-empty-content-'));
  workspaces.push(cwd);
  const root = path.join(cwd, 'content/systems');
  fs.mkdirSync(root, { recursive: true });
  fs.writeFileSync(path.join(root, '.gitkeep'), '');
  fs.mkdirSync(path.join(cwd, 'public/downloads/linear-website'), { recursive: true });
  fs.writeFileSync(path.join(cwd, 'public/downloads/linear-website/DESIGN.md'), 'stale');
  expect(listSystems(root)).toEqual([]);
  const result = spawnSync(
    process.execPath,
    [path.resolve('node_modules/tsx/dist/cli.mjs'), path.resolve('scripts/prepare-content.ts')],
    { cwd, encoding: 'utf8' },
  );
  expect(result.status, result.stderr).toBe(0);
  expect(fs.readdirSync(path.join(cwd, 'public/downloads'))).toEqual([]);
});
