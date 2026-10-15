// Exercise real development hydration: production React omits attribute warnings.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';

const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'specora-detail-hydration-'));
const log = fs.openSync(path.join(workspace, 'preview.log'), 'w');
let preview;
let browser;

try {
  for (const file of ['package.json', 'tsconfig.json', 'next.config.ts', 'postcss.config.mjs'])
    fs.copyFileSync(file, path.join(workspace, file));
  fs.cpSync('src', path.join(workspace, 'src'), { recursive: true });
  fs.cpSync(
    'tests/fixtures/systems/linear-website',
    path.join(workspace, 'content/systems/linear-website'),
    {
      recursive: true,
    },
  );
  fs.symlinkSync(path.resolve('node_modules'), path.join(workspace, 'node_modules'));
  fs.symlinkSync(path.resolve('public'), path.join(workspace, 'public'));

  const socket = createServer();
  await new Promise((resolve, reject) => {
    socket.once('error', reject);
    socket.listen(0, '127.0.0.1', resolve);
  });
  const port = socket.address().port;
  await new Promise((resolve) => socket.close(resolve));
  const origin = `http://127.0.0.1:${port}`;
  // Webpack supports this isolated fixture's external node_modules symlink.
  preview = spawn(
    process.execPath,
    [
      path.resolve('node_modules/next/dist/bin/next'),
      'dev',
      '--webpack',
      '--hostname',
      '127.0.0.1',
      '--port',
      String(port),
    ],
    { cwd: workspace, stdio: ['ignore', log, log] },
  );
  const start = Date.now();
  let ready = false;
  while (Date.now() - start < 60000) {
    assert.equal(preview.exitCode, null, 'isolated preview must remain running');
    try {
      const response = await fetch(origin, { signal: AbortSignal.timeout(15000) });
      await response.text();
      ready = response.ok;
      if (ready) break;
    } catch {
      // Startup may not yet have opened its socket.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  assert.ok(ready, 'isolated preview must become accessible');

  browser = await chromium.launch({ headless: true });
  for (const reducedMotion of ['reduce', 'no-preference']) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text().split('\n')[0]);
    });
    await page.emulateMedia({ reducedMotion });
    await page.goto(`${origin}/systems/linear-website/`);
    await page.locator('#poster-enter').waitFor({ state: 'hidden', timeout: 20000 });
    assert.equal(
      await page.locator('#next-poster').count(),
      0,
      'single brand must omit its own next card',
    );
    const before = await page.evaluate(() => scrollY);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(800);
    const after = await page.evaluate(() => ({
      scroll: scrollY,
      stopped: document.documentElement.classList.contains('lenis-stopped'),
    }));
    assert.ok(after.scroll > before, 'single-brand detail must remain scrollable');
    assert.equal(after.stopped, false);
    assert.deepEqual(errors, [], `${reducedMotion}: hydration and runtime must have no errors`);
    await page.close();
  }
  console.log(
    'Passed: single-brand detail scroll and development hydration with reduced and normal motion.',
  );
} finally {
  await browser?.close();
  if (preview && preview.exitCode === null) {
    await new Promise((resolve) => {
      const deadline = setTimeout(() => preview.kill('SIGKILL'), 3000);
      preview.once('exit', () => {
        clearTimeout(deadline);
        resolve();
      });
      preview.kill('SIGTERM');
    });
  }
  fs.closeSync(log);
  fs.rmSync(workspace, { recursive: true, force: true });
}
