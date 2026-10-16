import { expect, test } from '@playwright/test';

test('brand title decelerates with subpixel movement instead of one-pixel steps', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 15000 });
  await page.keyboard.press('ArrowRight');
  const tail = await page.evaluate(async () => {
    const line = document.querySelector<HTMLElement>('.reference-home-titles .gsap\\:line')!;
    const target = -window.innerWidth;
    const frames: number[] = [];
    const start = performance.now();
    return new Promise<number[]>((resolve) => {
      function sample(now: number) {
        const x = new DOMMatrix(getComputedStyle(line).transform).m41;
        const remaining = Math.abs(x - target);
        if (remaining < 8 && remaining > 0.03) frames.push(x);
        if (now - start >= 2600) resolve(frames);
        else requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    });
  });
  expect(tail.length, 'capture the visible deceleration near the final position').toBeGreaterThan(
    8,
  );
  expect(
    tail.filter((x) => Math.abs(x - Math.round(x)) > 0.001).length,
    'text should move by fractions of a pixel instead of pausing and jumping by a whole pixel',
  ).toBeGreaterThan(8);
});
