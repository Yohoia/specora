import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('home intro is readable before JavaScript or poster loading', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.route('**/atlas/posters/*', (route) => route.abort());
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#home-enter h1')).toBeVisible();
  } finally {
    await context.close();
  }
});

test('failed poster requests cannot trap the home entrance', async ({ page }) => {
  await page.route('**/atlas/posters/*', (route) => route.abort());
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#home-enter h1')).toBeVisible({ timeout: 3000 });
  await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 12000 });
  await expect(page.getByRole('link', { name: '探索品牌规范' })).toBeVisible();
  const link = page.getByRole('link', { name: 'All brands', exact: true });
  await expect
    .poll(() => link.evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).m42))
    .toBe(0);
  await link.click();
  await expect(page).toHaveURL(/\/discover/);
});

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
  const references = readdirSync('content/systems', { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(({ name: slug }) => {
      const system = JSON.parse(readFileSync(`content/systems/${slug}/system.json`, 'utf8'));
      return system.artwork.image;
    });
  expect(references.length).toBeGreaterThan(0);
  for (const reference of references) {
    expect(reference, 'homepage poster should use WebP').toMatch(/\.webp$/);
    const bytes = readFileSync(`public${reference}`).byteLength;
    expect(bytes, `${reference} should stay below 400 KB`).toBeLessThan(400 * 1024);
  }
});

test('the home preload budget prioritizes one poster and the two interface fonts', async ({
  request,
}) => {
  const response = await request.get('/');
  const html = await response.text();
  const preloads = html.match(/<link\b[^>]*rel="preload"[^>]*>/g) ?? [];
  const fonts = preloads.filter((link) => link.includes('as="font"'));
  // Next may serialize a hint in both the head and a streamed head segment;
  // browsers deduplicate identical font URLs, so measure the request budget.
  const fontUrls = new Set(fonts.map((link) => /href="([^"]+)"/.exec(link)?.[1]));
  expect(fontUrls.size).toBe(2);
  expect(fonts.every((link) => link.includes('.woff2'))).toBe(true);
  const posters = preloads.filter((link) => link.includes('/atlas/posters/'));
  expect(posters).toHaveLength(1);
});

test('brand and texture display assets stay below a combined 100 KB', () => {
  const images = [
    'brand/full',
    'brand/wordmark',
    'brand/symbol',
    'atlas/images/paper',
    'atlas/images/shadows',
  ];
  const bytes = images.reduce(
    (total, image) => total + readFileSync(`public/${image}.webp`).byteLength,
    0,
  );
  expect(bytes).toBeLessThan(100_000);
});
