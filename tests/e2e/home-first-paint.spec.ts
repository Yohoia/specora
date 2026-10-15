import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('hydration and refresh preserve the painted brand title and poster scale', async ({
  page,
}) => {
  // Hold hydration until the server-rendered entrance has painted. Repeat on
  // refresh: a warm image cache must not conceal a different animation reset.
  for (let visit = 0; visit < 2; visit++) {
    let releaseScripts!: () => void;
    const scriptsReady = new Promise<void>((resolve) => (releaseScripts = resolve));
    await page.route('**/*.js', async (route) => {
      await scriptsReady;
      await route.continue();
    });
    try {
      if (visit) await page.reload({ waitUntil: 'commit' });
      else await page.goto('/', { waitUntil: 'commit' });
      await expect(page.locator('#home-enter h1')).toBeVisible();
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const frames = page.evaluate(async () => {
        const samples: { visible: number; total: number; scale: number }[] = [];
        const start = performance.now();
        return new Promise<typeof samples>((resolve) => {
          function sample() {
            const heading = document.querySelector('#home-enter h1')!;
            let visible = 0;
            let total = 0;
            for (const row of heading.querySelectorAll('.gsap\\:name')) {
              const clip = row.getBoundingClientRect();
              const chars = row.querySelectorAll('.gsap\\:chars');
              for (const node of chars.length ? chars : [row]) {
                const box = node.getBoundingClientRect();
                total++;
                if (box.top < clip.bottom - 2 && box.bottom > clip.top + 2) visible++;
              }
            }
            const image = document.querySelector('#home-enter img')!;
            samples.push({
              visible,
              total,
              scale: new DOMMatrix(getComputedStyle(image).transform).a,
            });
            if (performance.now() - start > 1600) resolve(samples);
            else requestAnimationFrame(sample);
          }
          sample();
        });
      });
      releaseScripts();
      const samples = await frames;
      expect(samples.length).toBeGreaterThan(10);
      expect(
        samples.filter((frame) => frame.visible === 0),
        'painted title never resets offscreen',
      ).toHaveLength(0);
      const scaleSteps = samples
        .slice(1)
        .map((frame, i) => Math.abs(frame.scale - samples[i].scale));
      expect(
        Math.max(...scaleSteps),
        'poster does not snap to its animation start scale',
      ).toBeLessThan(0.04);
    } finally {
      releaseScripts();
      await page.unrouteAll({ behavior: 'wait' });
    }
  }
});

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

test('late paper textures fade in without a full-screen dark flash', async ({ page, isMobile }) => {
  if (isMobile) {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.reference-paper')).toBeHidden();
    return;
  }
  let releaseTextures!: () => void;
  const texturesReady = new Promise<void>((resolve) => (releaseTextures = resolve));
  await page.route('**/atlas/images/*.webp', async (route) => {
    await texturesReady;
    await route.continue();
  });
  try {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const frames = page.evaluate(async () => {
      const image = document.querySelector<HTMLImageElement>('.reference-paper img')!;
      const samples: { loaded: boolean; opacity: number }[] = [];
      const start = performance.now();
      return new Promise<typeof samples>((resolve) => {
        function sample() {
          samples.push({
            loaded: image.complete && image.naturalWidth > 0,
            opacity: Number(getComputedStyle(image).opacity),
          });
          if (performance.now() - start > 1800) resolve(samples);
          else requestAnimationFrame(sample);
        }
        sample();
      });
    });
    releaseTextures();
    const samples = await frames;
    expect(
      samples.find((frame) => frame.loaded)?.opacity,
      'texture starts transparent when decoded',
    ).toBeLessThan(0.2);
    expect(samples.at(-1)?.opacity, 'texture reaches its intended appearance').toBe(1);
    const opacitySteps = samples.slice(1).map((frame, i) => frame.opacity - samples[i].opacity);
    expect(
      Math.max(...opacitySteps),
      'no single frame introduces the whole dark overlay',
    ).toBeLessThan(0.2);
  } finally {
    releaseTextures();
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
