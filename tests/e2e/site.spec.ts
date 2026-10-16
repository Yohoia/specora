import { test, expect } from '@playwright/test';
import fs from 'node:fs';
const system = JSON.parse(fs.readFileSync('tests/fixtures/systems/linear/system.json', 'utf8'));

async function openDocument(page: import('@playwright/test').Page, route = '/systems/linear/') {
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
  await expect(brand.locator('img')).toHaveAttribute('src', '/brand/full.webp');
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
  await expect(page).toHaveURL(/systems\/linear/, { timeout: 12000 });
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

test('detail header scrolls away and its navigation returns to brands', async ({ page }) => {
  await openDocument(page);
  const header = page.locator('.reference-header');
  await expect(header).toHaveCSS('position', 'absolute');
  await expect
    .poll(async () => {
      const box = await header.boundingBox();
      return box!.y + box!.height;
    })
    .toBeLessThan(0);
  await header.scrollIntoViewIfNeeded();
  const navigation = header.getByRole('navigation');
  await navigation.getByRole('link', { name: 'All brands', exact: true }).click();
  await expect(page).toHaveURL(/discover/, { timeout: 12000 });
  await expect(header).toBeHidden();
  await expect(page.getByRole('link', { name: '返回首页', exact: true })).toBeVisible();
  await expect(page.getByRole('textbox', { name: '搜索品牌、字体或风格' })).toBeVisible();
});

test('search, finite resource grid, detail and retained query', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/discover/');
  await expect(page.locator('output')).toContainText('6 个品牌');
  await page.waitForTimeout(1600);
  const resources = page.getByRole('list', { name: '品牌设计资源' }).getByRole('link');
  await expect(resources).toHaveCount(6);
  const hrefs = await resources.evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute('href')),
  );
  expect(new Set(hrefs).size).toBe(6);
  const viewport = page.viewportSize()!;
  const search = page.getByRole('textbox', { name: '搜索品牌、字体或风格' });
  await search.fill('Linear');
  await expect(page.locator('output')).toContainText('1 个品牌');
  await page.waitForTimeout(1800);
  // A single search result renders one resource and retains its Flip handoff.
  await expect(resources).toHaveCount(1);
  const motion = await page
    .locator('.gsap\\:slide')
    .filter({ hasText: 'Linear' })
    .evaluateAll(async (nodes) => {
      const node = nodes.find((el) => {
        const box = (el.querySelector('article') ?? el).getBoundingClientRect();
        return (
          box.left > 0 && box.top > 65 && box.right < innerWidth && box.bottom < innerHeight - 16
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
  await expect(page).toHaveURL(/systems\/linear\/?\?q=Linear/, { timeout: 12000 });
  await expect(page.locator('figure h1')).toContainText('Linear');
  await page.getByRole('banner').getByRole('link', { name: 'All brands', exact: true }).click();
  await expect(page).toHaveURL(/discover/, { timeout: 12000 });
  expect(errors).toEqual([]);
  await search.fill('no-such-brand');
  await expect(page.getByText('没有找到相关规范')).toBeVisible();
  await page.getByRole('button', { name: '清除搜索' }).first().click();
  await expect(page.locator('output')).toContainText('6 个品牌');
});

test('reference files offer Compact only for DESIGN.md and exact source downloads', async ({
  page,
}) => {
  await openDocument(page);
  const reference = page.locator('#brand-specification');
  const fileNames = ['DESIGN.md', 'Tailwind v4', 'CSS Variables', 'Design Tokens'];
  const mobile = page.viewportSize()!.width < 1024;
  const tabs = reference.getByRole('tablist', {
    name: mobile ? '规范预览和文件' : '文件格式',
  });
  await expect(tabs.getByRole('tab')).toHaveText(mobile ? ['Preview', ...fileNames] : fileNames);

  await tabs.getByRole('tab', { name: 'CSS Variables' }).click();
  const code = reference.getByRole('tabpanel', { name: 'theme.css 文件内容' });
  await expect(code).toContainText('--color-accent: #5E6AD2');
  await expect(reference.getByRole('button', { name: 'Compact' })).toHaveCount(0);
  await expect(reference.getByRole('button', { name: 'Extended' })).toHaveCount(0);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    reference.getByRole('button', { name: 'Download' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('theme.css');
  expect(fs.readFileSync((await download.path())!, 'utf8')).toBe(
    fs.readFileSync(`tests/fixtures/systems/linear/theme.css`, 'utf8'),
  );
  await tabs.getByRole('tab', { name: 'Tailwind v4' }).click();
  await expect(reference.getByRole('tabpanel', { name: 'tailwind.css 文件内容' })).toContainText(
    '@theme {',
  );
  await tabs.getByRole('tab', { name: 'Design Tokens' }).click();
  await expect(reference.getByRole('tabpanel', { name: 'tokens.json 文件内容' })).toContainText(
    '"control": 5',
  );
});

test('copy and generated download follow the selected file variant', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openDocument(page);
  const reference = page.locator('#brand-specification');
  await reference.getByRole('tab', { name: 'DESIGN.md' }).click();
  await reference.getByRole('button', { name: 'Copy' }).click();
  await expect(page.getByRole('status')).toContainText('已复制文件内容');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    fs.readFileSync(`tests/fixtures/systems/linear/DESIGN.md`, 'utf8'),
  );
  await reference.getByRole('button', { name: 'Compact' }).click();
  await reference.getByRole('button', { name: 'Copy' }).click();
  const compact = await page.evaluate(() => navigator.clipboard.readText());
  expect(compact).toContain('## 圆角');
  expect(compact).not.toContain('主按钮：');
  await reference.getByRole('tab', { name: 'Tailwind v4' }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    reference.getByRole('button', { name: 'Download' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('tailwind.css');
  expect(fs.readFileSync((await download.path())!, 'utf8')).toContain('@theme {');
});

// Lenis must finish the current wheel movement before a native scrollIntoView jump.
async function waitForScrollToSettle(page: import('@playwright/test').Page) {
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        let previous = window.scrollY;
        let stableFrames = 0;
        const started = performance.now();
        function sample() {
          const current = window.scrollY;
          stableFrames = Math.abs(current - previous) < 0.1 ? stableFrames + 1 : 0;
          previous = current;
          if (stableFrames >= 8) resolve();
          else if (performance.now() - started > 5000) reject(new Error('Scroll did not settle'));
          else requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
      }),
  );
}

test('reference content scrolls through to the separate next-brand section', async ({ page }) => {
  await openDocument(page);
  const reference = page.locator('#brand-specification');
  await expect(reference.getByRole('navigation', { name: '浏览其他规范' })).toHaveCount(0);
  await expect(reference.locator('.related')).toHaveCount(0);

  await reference.evaluate((element) => element.scrollIntoView({ block: 'start' }));
  await waitForScrollToSettle(page);
  const before = await page.evaluate(() => window.scrollY);
  const pane =
    page.viewportSize()!.width < 1024
      ? reference.getByRole('tabpanel', { name: '设计规范预览' })
      : reference.getByRole('complementary', { name: '规范文件' });
  const box = (await pane.boundingBox())!;
  await page.mouse.move(
    box.x + box.width / 2,
    Math.min(box.y + 250, page.viewportSize()!.height - 60),
  );
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before + 40);

  await waitForScrollToSettle(page);
  await reference.evaluate((element) => element.scrollIntoView({ block: 'end' }));
  await waitForScrollToSettle(page);
  const atEnd = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(atEnd + 40);
  // Continue actual wheel input across the different responsive content heights.
  const targetTop = page.viewportSize()!.height - 50;
  await expect(async () => {
    const top = await page
      .locator('#next-poster')
      .evaluate((element) => element.getBoundingClientRect().top);
    if (top >= targetTop) {
      await page.mouse.wheel(0, Math.max(600, top - targetTop + 100));
      await waitForScrollToSettle(page);
    }
    await expect
      .poll(
        () =>
          page.locator('#next-poster').evaluate((element) => element.getBoundingClientRect().top),
        { timeout: 500 },
      )
      .toBeLessThan(targetTop);
  }).toPass({ timeout: 12000, intervals: [100] });
});

test('routes, static posters and reduced motion have no browser errors or overflow', async ({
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
    '/systems/linear/',
    '/systems/notion/',
    '/systems/spotify/',
  ]) {
    await page.goto(route);
    await page.waitForTimeout(1100);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  await expect(page.locator('canvas')).toHaveCount(0);
  expect(errors).toEqual([]);
  expect(failed).toEqual([]);
});

test('serves brand source downloads and excludes private evidence', async ({ request }) => {
  const response = await request.get('/downloads/linear/DESIGN.md');
  expect(response.status()).toBe(200);
  expect(await response.text()).toBe(
    fs.readFileSync('tests/fixtures/systems/linear/DESIGN.md', 'utf8'),
  );
  for (const url of ['/downloads/linear/evidence/notes.txt']) {
    expect((await request.get(url)).status()).toBe(404);
  }
});
