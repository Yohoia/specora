import { expect, test } from '@playwright/test';

test('catalog lists each resource once and keeps search, empty state and return navigation usable', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/discover/');
  const count = Number.parseInt((await page.locator('output').textContent())!);
  expect(count).toBeGreaterThan(0);
  const cards = page.getByRole('list', { name: '品牌设计资源' }).getByRole('link');
  await expect(cards).toHaveCount(count);
  const hrefs = await cards.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')));
  expect(new Set(hrefs).size).toBe(count);
  await expect(page.locator('.reference-header')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const theme = await page.locator('meta[name="theme-color"]').getAttribute('content');
  const search = page.getByRole('textbox', { name: '搜索品牌、字体或风格' });
  await search.fill('Linear');
  await expect(cards).toHaveCount(1);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', theme!);
  await expect(cards).toHaveAttribute('href', '/systems/linear');
  await search.fill('no-such-brand');
  await expect(cards).toHaveCount(0);
  await expect(page.getByRole('heading', { name: '没有找到相关规范' })).toBeVisible();
  await expect(page.getByRole('link', { name: '返回首页', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '显示全部资源', exact: true }).click();
  await expect(cards).toHaveCount(count);
  await page.getByRole('link', { name: '返回首页', exact: true }).click();
  await expect(page).toHaveURL(/:\d+\/$/);
  await expect(
    page.getByRole('banner').getByRole('link', { name: 'All brands', exact: true }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator('.reference-header a')
        .evaluateAll((nodes) =>
          nodes.every(
            (node) => Math.abs(new DOMMatrix(getComputedStyle(node).transform).m42) < 0.01,
          ),
        ),
    )
    .toBe(true);
  expect(errors).toEqual([]);
});

test('filtered resource expands into the matching detail and returns to the same search', async ({
  page,
}) => {
  await page.goto('/discover/');
  await page.getByRole('textbox', { name: '搜索品牌、字体或风格' }).fill('i');
  const cards = page.getByRole('list', { name: '品牌设计资源' }).getByRole('link');
  const card = cards.nth(1);
  const href = (await card.getAttribute('href'))!;
  const name = (await card.getAttribute('title'))!.replace(/ Design$/, '');
  await card.click();
  await expect(page).toHaveURL(
    (url) => url.pathname.replace(/\/$/, '') === href && url.searchParams.get('q') === 'i',
    { timeout: 15000 },
  );
  await expect(page.locator('figure h1')).toContainText(name);
  await expect(page.locator('#discover-handoff')).toHaveCSS('display', 'none');
  await page.getByRole('banner').getByRole('link', { name: 'All brands', exact: true }).click();
  await expect(page).toHaveURL(/discover\/?\?q=i/, { timeout: 15000 });
  await expect(page.getByRole('textbox', { name: '搜索品牌、字体或风格' })).toHaveValue('i');
  await expect(cards).toHaveCount(Number.parseInt((await page.locator('output').textContent())!));
});
