import { expect, test } from '@playwright/test';

for (const navigation of ['logo', 'back'] as const) {
  test(`returning from all brands via ${navigation} restores three complete home cards`, async ({
    page,
  }) => {
    if (navigation === 'back') {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/');
      await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 20000 });
      await page.getByRole('banner').getByRole('link', { name: 'All brands', exact: true }).click();
    } else await page.goto('/discover/');
    await expect(page.locator('output')).toContainText('6 个品牌');
    if (navigation === 'back') await page.goBack();
    else await page.getByRole('link', { name: 'specora 规范库' }).click();
    await expect(page).toHaveURL(/:\d+\/$/);
    await expect(page.locator('#home-enter')).toHaveCount(0);
    await expect
      .poll(
        () =>
          page.locator('#walk-path > a').evaluateAll(
            (slides) =>
              slides.filter((slide) => {
                const cover = slide.querySelector('article')!;
                const box = cover.getBoundingClientRect();
                return (
                  slide.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
                  box.left >= 0 &&
                  box.top >= 0 &&
                  box.right <= innerWidth &&
                  box.bottom <= innerHeight
                );
              }).length,
          ),
        { timeout: 5000, message: 'all three stamps return into the viewport' },
      )
      .toBe(3);
  });
}

test('first home entrance keeps brand lettering in the same background layer', async ({
  page,
}, testInfo) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  // Enable hit testing on the decorative text without altering its appearance.
  await page.addStyleTag({
    content: '#home-enter *, #page-content * { pointer-events: auto !important; }',
  });
  const frames = await page.evaluate(async () => {
    const frames: { t: number; layer: string; entering: boolean }[] = [];
    const start = performance.now();
    let completedAt = 0;
    return await new Promise<typeof frames>((resolve) => {
      const sample = () => {
        const entry = document.querySelector('#home-enter');
        const titles = document.querySelectorAll<HTMLElement>(
          '[data-flip-id="linear-website:name1"], [data-flip-id="linear-website:name2"]',
        );
        for (const title of titles) {
          if (!title.closest('.reference-home-titles')) continue;
          const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
          let text: Node | null;
          while ((text = walker.nextNode())) {
            const range = document.createRange();
            range.selectNodeContents(text);
            const box = range.getBoundingClientRect();
            const x = box.x + box.width / 2;
            const y = box.y + box.height / 2;
            if (x <= 0 || x >= innerWidth || y <= 0 || y >= innerHeight) continue;
            const painted = document
              .elementsFromPoint(x, y)
              .find(
                (node) =>
                  node.closest('.reference-home-titles') ||
                  node.closest('.gsap\\:poster\\/source, .gsap\\:poster\\/destination'),
              );
            if (painted && title.contains(painted)) {
              frames.push({
                t: performance.now() - start,
                layer: title.closest('#home-enter') ? 'entrance' : 'deck',
                entering: !!entry,
              });
            }
          }
        }
        if (!entry && !completedAt) completedAt = performance.now();
        if (
          (completedAt && performance.now() - completedAt > 400) ||
          performance.now() - start > 16000
        )
          return resolve(frames);
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
  });
  await testInfo.attach('home-title-layers.json', {
    body: JSON.stringify(frames),
    contentType: 'application/json',
  });
  expect(frames.length, 'sample visible brand lettering while the stamp shrinks').toBeGreaterThan(
    10,
  );
  expect(
    frames.filter((frame) => frame.entering).length,
    'lettering is visible before handover',
  ).toBeGreaterThan(10);
  expect(
    [...new Set(frames.map((frame) => frame.layer))],
    'visible lettering stays in the deck background through entrance and handover',
  ).toEqual(['deck']);
  await expect(page.locator('#home-enter')).toHaveCount(0);
});
