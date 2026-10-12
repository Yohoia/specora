import { test, expect } from '@playwright/test';
import fs from 'node:fs';
const system = JSON.parse(fs.readFileSync('content/systems/linear-website/system.json', 'utf8'));

async function openDocument(
  page: import('@playwright/test').Page,
  route = '/systems/linear-website/',
) {
  await page.goto(route);
  await expect(page.locator('#poster-enter')).toHaveCSS('display', 'none', { timeout: 12000 });
  await page.locator('#brand-specification').scrollIntoViewIfNeeded();
}

test('source entry, keyboard deck and animated navigation', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('#home-enter')).toContainText('Yohoia');
  await expect(page.getByRole('link', { name: 'All brands', exact: true })).toBeVisible({
    timeout: 12000,
  });
  await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 20000 });
  await expect(page.locator('.reference-home-intro h1')).toContainText('Good design,');
  await expect(page.locator('.reference-home-intro')).toContainText(
    '每个品牌，都有自己的设计语言。',
  );
  await expect(page.getByRole('link', { name: '探索品牌规范' })).toHaveCSS('opacity', '1');
  const brand = page.getByRole('link', { name: 'specora 规范库' });
  await expect(brand.locator('img')).toHaveCount(1);
  await expect(brand.locator('img')).toHaveAttribute('src', '/brand/full.png');
  await expect(page.getByRole('link', { name: 'About', exact: true })).toHaveCount(0);
  const navigation = await page
    .getByRole('link', { name: 'All brands', exact: true })
    .boundingBox();
  expect(navigation!.x).toBeGreaterThan(page.viewportSize()!.width / 2);
  const background = page.locator('#page-content > div').first();
  const before = await background.evaluate((node) => getComputedStyle(node).backgroundColor);
  await page.keyboard.press('ArrowRight');
  await expect
    .poll(() => background.evaluate((node) => getComputedStyle(node).backgroundColor))
    .not.toBe(before);
  await page.getByRole('link', { name: 'All brands', exact: true }).click();
  await expect(page).toHaveURL(/discover/);
  await expect(page.locator('.reference-brand-caption')).toHaveCount(30);
  expect(errors).toEqual([]);
});

test('featured poster opens, brand introduction returns and main action works', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 20000 });
  await page.locator('#walk-path a[data-current="1"]').click();
  await expect(page).toHaveURL(/systems\/linear-website/, { timeout: 12000 });
  await expect(page.locator('figure h1')).toContainText('Linear');
  const source = page.locator('figure .gsap\\:text .reference-source-site');
  await expect(source).toHaveAttribute('href', system.source_url);
  await expect(source).toHaveText(system.source_url);
  await expect(source.locator('svg')).toHaveClass(/lucide-square-arrow-up-right/);
  await page.context().route(system.source_url, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<title>Original website</title>',
    }),
  );
  const [original] = await Promise.all([
    page.context().waitForEvent('page', { timeout: 10000 }),
    source.click(),
  ]);
  await expect(original).toHaveURL(system.source_url);
  await original.close();
  await page.getByRole('link', { name: 'specora 规范库' }).click();
  await expect(page).toHaveURL('http://127.0.0.1:4173/', { timeout: 12000 });
  await expect(page.locator('.reference-home-intro h1')).toBeVisible();
  await page.getByRole('link', { name: '探索品牌规范' }).click();
  await expect(page).toHaveURL(/discover/, { timeout: 12000 });
  await expect(page.getByRole('textbox', { name: '搜索品牌、字体或风格' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('detail header scrolls away and document navigation returns to brands', async ({ page }) => {
  await openDocument(page);
  const header = page.locator('.reference-header');
  await expect(header).toHaveCSS('position', 'absolute');
  await expect
    .poll(async () => {
      const box = await header.boundingBox();
      return box!.y + box!.height;
    })
    .toBeLessThan(0);
  const navigation = page.getByRole('navigation', { name: '品牌导航' });
  await navigation.getByRole('link', { name: 'All brands', exact: true }).click();
  await expect(page).toHaveURL(/discover/, { timeout: 12000 });
  await expect(header).toHaveCSS('position', 'fixed');
  await expect(page.getByRole('textbox', { name: '搜索品牌、字体或风格' })).toBeVisible();
});

test('search, source grid drag, detail and retained query', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/discover/');
  await expect(page.locator('output')).toContainText('6 个品牌');
  await page.waitForTimeout(1600);
  const container = page.locator('.gsap\\:container');
  const before = await container.getAttribute('style');
  const viewport = page.viewportSize()!;
  await page.mouse.move(viewport.width / 2, viewport.height / 2);
  await page.mouse.down();
  await page.mouse.move(viewport.width / 2 - 180, viewport.height / 2 + 100, { steps: 16 });
  await page.mouse.up();
  await expect.poll(() => container.getAttribute('style')).not.toBe(before);
  const search = page.getByRole('textbox', { name: '搜索品牌、字体或风格' });
  await search.fill('Linear');
  await expect(page.locator('output')).toContainText('1 个品牌');
  await page.waitForTimeout(1800);
  // Repeated source tiles keep the infinite grid filled for a single search result.
  const motion = await page
    .locator('.gsap\\:slide')
    .filter({ hasText: 'Linear' })
    .evaluateAll(async (nodes) => {
      const node = nodes.find((el) => {
        const box = el.getBoundingClientRect();
        return (
          box.left > 0 && box.top > 65 && box.right < innerWidth && box.bottom < innerHeight - 90
        );
      }) as HTMLElement | undefined;
      (node ?? (nodes[Math.floor(nodes.length / 2)] as HTMLElement)).click();
      // Sample the visible motion, not just whether the destination route loads.
      const frames: number[][] = [];
      const start = performance.now();
      await new Promise<void>((resolve) => {
        const sample = () => {
          const names = [...document.querySelectorAll('.gsap\\:title\\/destination.gsap\\:name')];
          frames.push(names.map((el) => new DOMMatrix(getComputedStyle(el).transform).m42));
          if (performance.now() - start < 1800) requestAnimationFrame(sample);
          else resolve();
        };
        requestAnimationFrame(sample);
      });
      return frames;
    });
  expect(
    motion.some(
      ([first, second]) => first < -viewport.height * 0.8 && second > viewport.height * 0.8,
    ),
  ).toBe(true);
  expect(
    motion.some(
      ([first, second]) =>
        first < -10 &&
        first > -viewport.height * 0.7 &&
        second > 10 &&
        second < viewport.height * 0.8,
    ),
  ).toBe(true);
  await expect(page).toHaveURL(/systems\/linear-website\/?\?q=Linear/, { timeout: 12000 });
  await expect(page.locator('figure h1')).toContainText('Linear');
  await page.getByRole('banner').getByRole('link', { name: 'All brands', exact: true }).click();
  await expect(page).toHaveURL(/discover/, { timeout: 12000 });
  expect(errors).toEqual([]);
  await search.fill('no-such-brand');
  await expect(page.getByText('没有找到相关规范')).toBeVisible();
  await page.getByRole('button', { name: '清除搜索' }).first().click();
  await expect(page.locator('output')).toContainText('6 个品牌');
});

test('file tabs, exact download bytes and historical version', async ({ page }) => {
  await openDocument(page);
  await page.getByRole('tab', { name: 'CSS', exact: true }).click();
  await expect(page.getByRole('tabpanel')).toContainText('--color-accent: #5E6AD2');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: '下载 .css' }).click(),
  ]);
  expect(fs.readFileSync((await download.path())!, 'utf8')).toBe(
    fs.readFileSync(
      `content/systems/linear-website/versions/${system.current_version}/theme.css`,
      'utf8',
    ),
  );
  await page.getByRole('tab', { name: 'Tokens', exact: true }).click();
  await expect(page.getByRole('tabpanel')).toContainText('"control": 5');
  await openDocument(page, `/systems/linear-website/versions/${system.published_versions[0]}/`);
  await page.getByRole('tab', { name: 'CSS', exact: true }).click();
  await expect(page.getByRole('tabpanel')).toContainText('#6B72D9');
});

test('clipboard content and file wrapping', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openDocument(page);
  await page.getByRole('button', { name: '复制', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('已复制文件内容');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    fs.readFileSync(
      `content/systems/linear-website/versions/${system.current_version}/DESIGN.md`,
      'utf8',
    ),
  );
  const wrap = page.getByRole('button', { name: '自动换行' });
  await expect(page.locator('.file-body pre')).toHaveCSS('white-space', 'pre-wrap');
  await wrap.click();
  await expect(wrap).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.file-body pre')).toHaveCSS('white-space', 'pre');
});

test('routes, local Rive assets and reduced motion have no browser errors or overflow', async ({
  page,
}) => {
  const errors: string[] = [];
  const failed: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400) failed.push(response.url());
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const route of [
    '/',
    '/discover/',
    '/systems/linear-website/',
    '/systems/notion-website/',
    '/systems/spotify-website/',
  ]) {
    await page.goto(route);
    await page.waitForTimeout(1100);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  await expect(page.locator('canvas')).toHaveCount(1);
  expect(errors).toEqual([]);
  expect(failed).toEqual([]);
});
