// Browser regressions use demo data in an isolated checkout; the site's content stays untouched.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const project = process.cwd();
const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'specora-browser-fixtures-'));
let child;
let stopping = false;
const stop = () => {
  stopping = true;
  child?.kill('SIGTERM');
};
process.on('SIGTERM', stop);
process.on('SIGINT', stop);

async function run(script, args = []) {
  child = spawn(process.execPath, [script, ...args], { cwd: workspace, stdio: 'inherit' });
  await new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', (code, signal) => {
      if (code === 0 || signal === 'SIGTERM') resolve();
      else reject(new Error(`Fixture command failed: ${script} (${code})`));
    });
  });
}

try {
  for (const file of ['package.json', 'tsconfig.json', 'next.config.ts', 'postcss.config.mjs'])
    fs.copyFileSync(path.join(project, file), path.join(workspace, file));
  fs.cpSync(path.join(project, 'src'), path.join(workspace, 'src'), { recursive: true });
  const probeRoute = path.join(workspace, 'src/app/review-probe');
  fs.mkdirSync(probeRoute, { recursive: true });
  fs.copyFileSync(
    path.join(project, 'tests/fixtures/ReviewProbe.tsx'),
    path.join(probeRoute, 'page.tsx'),
  );
  fs.cpSync(path.join(project, 'public'), path.join(workspace, 'public'), { recursive: true });
  fs.cpSync(path.join(project, 'tests/fixtures/systems'), path.join(workspace, 'content/systems'), {
    recursive: true,
  });
  fs.symlinkSync(path.join(project, 'node_modules'), path.join(workspace, 'node_modules'));
  await run(path.join(project, 'node_modules/tsx/dist/cli.mjs'), [
    path.join(project, 'scripts/prepare-content.ts'),
  ]);
  // Webpack supports the external node_modules symlink used by this temporary checkout.
  if (!stopping)
    await run(path.join(project, 'node_modules/next/dist/bin/next'), ['build', '--webpack']);
  if (!stopping) await run(path.join(project, 'scripts/serve.mjs'));
} finally {
  process.off('SIGTERM', stop);
  process.off('SIGINT', stop);
  fs.rmSync(workspace, { recursive: true, force: true });
}
