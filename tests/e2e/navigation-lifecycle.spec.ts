import { expect, test } from '@playwright/test';

test('direct empty search reveals the navigation and can return to all brands', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/discover/?q=no-such-brand');
  await expect(page.getByRole('heading', { name: '没有找到相关规范' })).toBeVisible();
  await expect(page.locator('.reference-header')).toBeHidden();
  await expect(page.getByRole('link', { name: '返回首页', exact: true })).toBeInViewport();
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
      await expect(page.locator('.reference-brand-caption')).toHaveCount(6);
      await page.waitForTimeout(1800);
      await page.locator('.gsap\\:slide').evaluateAll((nodes) => {
        const visible = nodes.find((node) => {
          const box = (node.querySelector('article') ?? node).getBoundingClientRect();
          return (
            box.left > 0 && box.top > 65 && box.right < innerWidth && box.bottom < innerHeight - 16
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
