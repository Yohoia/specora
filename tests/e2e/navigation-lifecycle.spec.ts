import { expect, test } from '@playwright/test';

test('direct empty search reveals the navigation and can return to all brands', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/discover/?q=no-such-brand');
  await expect(page.getByRole('heading', { name: '没有找到相关规范' })).toBeVisible();
  const header = page.locator('.reference-header');
  const logo = header.getByRole('link', { name: 'specora 规范库' });
  await expect(logo).toBeInViewport();
  await expect
    .poll(() => logo.evaluate((element) => new DOMMatrix(getComputedStyle(element).transform).m42))
    .toBe(0);
  await expect(header.getByRole('link', { name: 'All brands', exact: true })).toBeInViewport();
  await page.getByRole('button', { name: '清除搜索' }).first().click();
  await expect(page.locator('output')).toContainText('6 个品牌');
});

for (const origin of ['home', 'discover']) {
  test(`${origin} exit cannot replay or lock scrolling after a breakpoint change`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(origin === 'home' ? '/' : '/discover/');
    if (origin === 'home') {
      await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 20000 });
      await page.locator('#walk-path > a[data-current="1"]').click();
    } else {
      await expect(page.locator('.reference-brand-caption')).toHaveCount(30);
      await page.waitForTimeout(1800);
      await page.locator('.gsap\\:slide').evaluateAll((nodes) => {
        const visible = nodes.find((node) => {
          const box = node.getBoundingClientRect();
          return (
            box.left > 0 && box.top > 65 && box.right < innerWidth && box.bottom < innerHeight - 90
          );
        });
        if (!visible) throw new Error('Expected a visible brand card');
        (visible as HTMLElement).click();
      });
    }
    await expect(page).toHaveURL(/\/systems\//, { timeout: 15000 });
    await expect(page.locator('#poster-enter')).toHaveCSS('display', 'none', { timeout: 12000 });
    for (const width of [800, 1400, 800]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(400);
      expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('clip');
    }
    const before = await page.evaluate(() => scrollY);
    await page.mouse.move(100, 400);
    await page.mouse.wheel(0, 400);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before);
    expect(errors).toEqual([]);
  });
}
