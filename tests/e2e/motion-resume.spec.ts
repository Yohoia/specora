import { expect, test } from '@playwright/test';

test('visiting a detail does not make later transitions jump after a busy frame', async ({
  page,
}) => {
  await page.goto('/systems/linear/');
  await expect(page.locator('#poster-enter')).toHaveCSS('display', 'none', { timeout: 15000 });
  await page.getByRole('link', { name: 'specora 规范库' }).click();
  await expect(page).toHaveURL(/:\d+\/$/);
  await expect(page.locator('#home-enter')).toHaveCount(0);
  await page.waitForTimeout(1000);
  await page.locator('#walk-path > a[href="/systems/linear"]').first().click();
  await page.waitForTimeout(1000);
  const { before, after } = await page.evaluate(async () => {
    const image = document.querySelector<HTMLElement>(
      '.reference-home-flip .gsap\\:poster\\/destination img',
    )!;
    const box = () => {
      const b = image.getBoundingClientRect();
      return [b.x, b.y, b.width, b.height];
    };
    const before = box();
    // Simulate a genuinely busy frame. GSAP's default lag compensation should
    // resume the visual timeline rather than teleport it 650ms forward.
    const start = performance.now();
    while (performance.now() - start < 650) {
      /* deliberate main-thread stall */
    }
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
    return { before, after: box() };
  });
  const viewport = page.viewportSize()!;
  expect(
    Math.max(...before.map((v, i) => Math.abs(v - after[i]))),
    'detail scrolling must not globally disable lag compensation for later transitions',
  ).toBeLessThan(Math.max(viewport.width, viewport.height) * 0.22);
});
