import { expect, test } from '@playwright/test';

test('resizing keeps the selected home artwork and its title aligned across breakpoints', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 15000 });
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  for (const size of [
    { width: 390, height: 844 },
    { width: 1440, height: 900 },
    { width: 800, height: 900 },
    { width: 1280, height: 800 },
  ]) {
    await page.setViewportSize(size);
    const expectedCenter = size.width * (size.width >= 1024 ? 0.67 : 0.5);
    await expect
      .poll(
        async () => {
          const center = await page
            .locator('#walk-path > a[data-current="3"] article')
            .evaluate((node) => {
              const box = node.getBoundingClientRect();
              return box.x + box.width / 2;
            });
          return Math.abs(center - expectedCenter);
        },
        { message: `${size.width}px: selected artwork remains centered in its column` },
      )
      .toBeLessThan(3);
    await expect
      .poll(
        async () => {
          const center = await page
            .locator('.reference-home-titles [data-current="3"] .gsap\\:name')
            .first()
            .evaluate((node) => {
              const box = node.getBoundingClientRect();
              return box.x + box.width / 2;
            });
          return Math.abs(center - expectedCenter);
        },
        { message: `${size.width}px: selected title follows the same brand` },
      )
      .toBeLessThan(3);
  }
});
