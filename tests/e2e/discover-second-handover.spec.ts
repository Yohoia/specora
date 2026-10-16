import { expect, test } from '@playwright/test';

test('second discover card also uses the poster handoff', async ({ page }) => {
  await page.goto('/discover/');
  await page.waitForTimeout(1800);

  const clickableCards = async () =>
    await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.gsap\\:slide')]
        .map((node) => ({ node, box: node.querySelector('article')!.getBoundingClientRect() }))
        .filter(
          ({ box }) =>
            box.left >= 0 &&
            box.top >= 65 &&
            box.right <= innerWidth &&
            box.bottom <= innerHeight - 16,
        )
        .map(({ node, box }) => ({
          title: node.getAttribute('title'),
          x: box.left + box.width / 2,
          y: box.top + box.height / 2,
        })),
    );

  const firstCards = await clickableCards();
  const first = firstCards[0];
  expect(first).toBeTruthy();
  await page.mouse.click(first.x, first.y);
  await expect(page).toHaveURL(/systems\//);
  await page.waitForTimeout(900);

  await page.getByRole('banner').getByRole('link', { name: 'All brands', exact: true }).click();
  await expect(page).toHaveURL(/discover/);
  await page.waitForTimeout(1800);

  const secondCards = await clickableCards();
  const second = secondCards.find((card) => card.title !== first.title) ?? secondCards[0];
  expect(second).toBeTruthy();

  const sampling = page.evaluate(async () => {
    const frames: { path: string; sourceActive: boolean; handoffVisible: boolean }[] = [];
    const start = performance.now();
    await new Promise((resolve) => {
      const sample = () => {
        const handoff = document.querySelector<HTMLElement>('#discover-handoff');
        frames.push({
          path: location.pathname,
          sourceActive: [...document.querySelectorAll('.gsap\\:poster\\/source')].some((node) =>
            node.classList.contains('active'),
          ),
          handoffVisible:
            !!handoff &&
            getComputedStyle(handoff).display !== 'none' &&
            Number(getComputedStyle(handoff).opacity) > 0.01,
        });
        if (performance.now() - start < 3800) window.setTimeout(sample, 20);
        else resolve(null);
      };
      sample();
    });
    return frames;
  });

  await page.mouse.click(second.x, second.y);
  const frames = await sampling;
  await expect(page).toHaveURL(/systems\//);
  expect(frames.some((frame) => frame.sourceActive)).toBe(true);
  expect(frames.some((frame) => frame.handoffVisible)).toBe(true);
  await expect(page.locator('#discover-handoff')).toHaveCSS('display', 'none');
});
