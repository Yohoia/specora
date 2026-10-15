import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('home shows artwork color while the hero poster is still loading', async ({ page }) => {
  // Keep the exact failure mode observable: if the first poster is delayed on a
  // slow connection, the entry backdrop must not render as an opaque black screen.
  await page.route('**/atlas/posters/*', async () => {
    await new Promise(() => {});
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const backdrop = page.locator('[class*="gsap:backdrop"]').first();
  await expect(backdrop).toHaveCSS('mix-blend-mode', 'multiply');
  const color = await backdrop.evaluate((node) => getComputedStyle(node).backgroundColor);
  expect(color, color).toMatch(/rgba?\(|oklab\(/);
  const alpha = Number(
    color.match(/(?:, |\/ )([\d.]+)\)?$/)?.[1] ?? color.match(/, ?([\d.]+)\)$/)?.[1] ?? '1',
  );
  expect(alpha, color).toBeLessThan(0.5);
});

test('published poster artwork is encoded as compact WebP', () => {
  const manifest = readFileSync('out/index.html', 'utf8');
  const references = [...new Set(manifest.match(/\/atlas\/posters\/[^"'?\\]+\.webp/g) ?? [])];
  expect(references.length).toBeGreaterThan(0);
  for (const reference of references) {
    expect(reference, 'homepage poster should use WebP').toMatch(/\.webp$/);
    const bytes = readFileSync(`public${reference}`).byteLength;
    expect(bytes, `${reference} should stay below 400 KB`).toBeLessThan(400 * 1024);
  }
});
