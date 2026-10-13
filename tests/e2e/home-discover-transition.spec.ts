import { expect, test } from '@playwright/test';

test('home opens All brands through a visible animated curtain', async ({ page }, testInfo) => {
  await page.goto('/');
  await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 20000 });
  const frames = await page.evaluate(async () => {
    const frames: {
      t: number;
      route: string;
      overlayAlpha: number;
      backdropAlpha: number;
      path: string | null;
    }[] = [];
    const start = performance.now();
    return await new Promise<typeof frames>((resolve) => {
      const sample = () => {
        const overlay = document.querySelector<HTMLElement>('#about-leave');
        const backdrop = overlay?.querySelector<HTMLElement>('.gsap\\:backdrop');
        const style = overlay ? getComputedStyle(overlay) : null;
        frames.push({
          t: performance.now() - start,
          route: location.pathname,
          overlayAlpha: style?.visibility === 'visible' ? Number(style.opacity) : 0,
          backdropAlpha: backdrop ? Number(getComputedStyle(backdrop).opacity) : 0,
          path: overlay?.querySelector('.gsap\\:path')?.getAttribute('d') ?? null,
        });
        if (location.pathname !== '/' || performance.now() - start > 4000) return resolve(frames);
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
      document.querySelector<HTMLElement>('header a[href="/discover"]')!.click();
    });
  });
  await testInfo.attach('home-discover-transition.json', {
    body: JSON.stringify(frames),
    contentType: 'application/json',
  });
  const visible = frames.filter((frame) => frame.route === '/' && frame.overlayAlpha > 0.9);
  expect(visible.length, 'the exit curtain is actually painted before navigation').toBeGreaterThan(
    5,
  );
  expect(
    new Set(visible.map((frame) => frame.path)).size,
    'curtain shape morphs while visible',
  ).toBeGreaterThan(5);
  expect(
    visible.filter((frame) => frame.backdropAlpha > 0.2 && frame.backdropAlpha < 0.8).length,
    'backdrop fades over multiple frames',
  ).toBeGreaterThan(3);
  await expect(page).toHaveURL(/discover\/?$/);
  await expect(page.locator('output')).toContainText('6 个品牌');
});
