import { expect, test } from '@playwright/test';

test('return home fades the scrolled catalog before revealing the whole home scene', async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/discover/');
  await expect(page.locator('[data-resource-item]').last()).toHaveCSS('transform', 'none');
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  const sampling = page.evaluate(async () => {
    const frames: {
      t: number;
      scene: string;
      alpha: number;
      y: number;
      titleAlpha?: number;
      headerAlpha?: number;
      scroll: number;
      x?: number;
    }[] = [];
    const started = performance.now();
    let arrived = 0;
    let interrupted = false;
    return new Promise<typeof frames>((resolve) => {
      function sample(now: number) {
        const cover = document.querySelector<HTMLElement>('#walk-path [data-current="1"] article');
        if (cover) {
          if (!arrived) arrived = now;
          const title = document.querySelector<HTMLElement>(
            '.reference-home-titles [data-current="1"] > span',
          )!;
          frames.push({
            t: now - arrived,
            scene: 'home',
            alpha: Number(getComputedStyle(cover).opacity),
            y: new DOMMatrix(getComputedStyle(cover).transform).m42,
            x: cover.getBoundingClientRect().x,
            titleAlpha: Number(getComputedStyle(title).opacity),
            headerAlpha: Number(
              getComputedStyle(document.querySelector('.reference-header-nav')!).opacity,
            ),
            scroll: scrollY,
          });
          if (!interrupted && now - arrived > 180) {
            dispatchEvent(new WheelEvent('wheel', { deltaY: 150 }));
            interrupted = true;
          }
        } else {
          const content = [
            ...document.querySelectorAll<HTMLElement>(
              '[data-discover-navigation] a, [data-discover-intro], [data-resource-item]',
            ),
          ];
          if (content.length)
            frames.push({
              t: now - started,
              scene: 'discover',
              alpha: Math.max(...content.map((node) => Number(getComputedStyle(node).opacity))),
              y: 0,
              scroll: scrollY,
            });
        }
        if ((arrived && now - arrived > 1500) || now - started > 10000) resolve(frames);
        else requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    });
  });
  await page.getByRole('link', { name: '返回首页', exact: true }).click();
  const frames = await sampling;
  await testInfo.attach('discover-return.json', {
    body: JSON.stringify(frames),
    contentType: 'application/json',
  });
  const outgoing = frames.filter((frame) => frame.scene === 'discover');
  const incoming = frames.filter((frame) => frame.scene === 'home');
  expect(
    outgoing.filter((frame) => frame.alpha > 0.05 && frame.alpha < 0.95).length,
  ).toBeGreaterThan(5);
  expect(outgoing.at(-1)!.alpha, 'no visible catalog can jump when scrolling resets').toBeLessThan(
    0.03,
  );
  expect(incoming.length).toBeGreaterThan(30);
  expect(Math.max(...incoming.map((frame) => frame.y))).toBeGreaterThan(20);
  expect(Math.min(...incoming.map((frame) => frame.alpha))).toBeLessThan(0.15);
  expect(Math.min(...incoming.map((frame) => frame.titleAlpha!))).toBeLessThan(0.15);
  // The persistent header can start before the lazy home subtree commits.
  expect(Math.min(...incoming.map((frame) => frame.headerAlpha!))).toBeLessThan(0.5);
  expect(
    incoming.filter((frame) => frame.headerAlpha! > 0.05 && frame.headerAlpha! < 0.95).length,
  ).toBeGreaterThan(5);
  const middle = incoming.find((frame) => frame.t >= 400)!;
  expect(middle.y).toBeGreaterThan(1);
  const final = incoming.at(-1)!;
  expect(final.y).toBe(0);
  expect(final.alpha).toBe(1);
  expect(final.titleAlpha).toBe(1);
  expect(final.headerAlpha).toBe(1);
  expect(final.scroll).toBe(0);
  expect(
    Math.max(...incoming.map((frame) => frame.x!)) - Math.min(...incoming.map((frame) => frame.x!)),
    'wheel input during arrival must not shift the deck',
  ).toBeLessThan(0.1);
  await expect(page).toHaveURL(/:\d+\/$/);
  await expect(page.locator('#home-enter')).toHaveCount(0);
  await expect(page.locator('.reference-home-intro h1')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect
    .poll(
      () =>
        page
          .locator('#walk-path')
          .evaluate((node) => Math.abs(new DOMMatrix(getComputedStyle(node).transform).m41)),
      { message: 'carousel input resumes after arrival' },
    )
    .toBeGreaterThan(5);
  expect(errors).toEqual([]);
});

test('return home respects reduced motion without replaying the loading intro', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/discover/');
  await page.getByRole('link', { name: '返回首页', exact: true }).click();
  await expect(page).toHaveURL(/:\d+\/$/);
  await expect(page.locator('#home-enter')).toHaveCount(0);
  await expect(page.locator('#walk-path [data-current="1"] article')).toHaveCSS('opacity', '1');
  await expect(page.locator('#walk-path [data-current="1"] article')).toHaveCSS(
    'transform',
    'none',
  );
  await expect(page.getByRole('banner')).toBeVisible();
});
