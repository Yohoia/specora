import { expect, test } from '@playwright/test';

for (const origin of ['home', 'detail'] as const) {
  test(`${origin} to All brands reveals content gently from below`, async ({ page }, testInfo) => {
    await page.goto(origin === 'home' ? '/' : '/systems/linear/');
    if (origin === 'home') {
      await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 15000 });
    } else {
      await expect(page.locator('#poster-enter')).toHaveCSS('display', 'none', { timeout: 15000 });
    }
    const sampling = page.evaluate(async () => {
      const frames: { t: number; y: number; alpha: number; introY: number }[] = [];
      const started = performance.now();
      let arrived = 0;
      return new Promise<typeof frames>((resolve) => {
        function sample(now: number) {
          const intro = document.querySelector<HTMLElement>('[data-discover-intro]');
          const card = document.querySelector<HTMLElement>('[data-resource-item]');
          if (intro && card) {
            if (!arrived) arrived = now;
            frames.push({
              t: now - arrived,
              y: new DOMMatrix(getComputedStyle(card).transform).m42,
              alpha: Number(getComputedStyle(card).opacity),
              introY: new DOMMatrix(getComputedStyle(intro).transform).m42,
            });
          }
          if ((arrived && now - arrived >= 1800) || now - started > 10000) resolve(frames);
          else requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
      });
    });
    await page.getByRole('banner').getByRole('link', { name: 'All brands', exact: true }).click();
    const frames = await sampling;
    await testInfo.attach('discover-arrival.json', {
      body: JSON.stringify(frames),
      contentType: 'application/json',
    });
    expect(frames.length).toBeGreaterThan(30);
    expect(
      Math.max(...frames.map((frame) => frame.y)),
      'cards begin below their resting position',
    ).toBeGreaterThan(20);
    expect(
      Math.max(...frames.map((frame) => frame.introY)),
      'heading and search also float upward',
    ).toBeGreaterThan(10);
    const middle = frames.find((frame) => frame.t >= 500)!;
    expect(middle.y, 'the entrance should still be moving after half a second').toBeGreaterThan(1);
    expect(middle.alpha).toBeLessThan(0.98);
    const final = frames.at(-1)!;
    expect(Math.abs(final.y)).toBeLessThan(0.05);
    expect(final.alpha).toBe(1);
    expect(Math.abs(final.introY)).toBeLessThan(0.05);
    await expect(page.locator('h1')).toHaveCSS('color', 'rgb(242, 238, 222)');
  });
}

test('opening a card during arrival freezes its source position', async ({ page }) => {
  await page.goto('/discover/');
  await page.waitForFunction(() => {
    const card = document.querySelector<HTMLElement>('[data-resource-item]');
    return (
      card &&
      Number(getComputedStyle(card).opacity) > 0.15 &&
      new DOMMatrix(getComputedStyle(card).transform).m42 > 5
    );
  });
  const result = await page.evaluate(async () => {
    const source = document.querySelector<HTMLElement>('[data-resource-item]')!;
    const link = source.querySelector<HTMLAnchorElement>('a')!;
    const y = () => new DOMMatrix(getComputedStyle(source).transform).m42;
    const before = y();
    const href = link.getAttribute('href')!;
    link.click();
    const started = performance.now();
    await new Promise<void>((resolve) => {
      const sample = () =>
        performance.now() - started >= 180 ? resolve() : requestAnimationFrame(sample);
      requestAnimationFrame(sample);
    });
    return { before, after: y(), href };
  });
  expect(
    Math.abs(result.after - result.before),
    'arrival must not move the source while Flip expands it',
  ).toBeLessThan(0.1);
  await expect(page).toHaveURL((url) => url.pathname.replace(/\/$/, '') === result.href, {
    timeout: 15000,
  });
});
