import { test, expect } from '@playwright/test';

test('next card starts expanding from its visible position before the page bottom', async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/systems/aesop-website/');
  await expect(page.locator('#poster-enter')).toHaveCSS('display', 'none', { timeout: 20000 });
  await page.locator('#next-poster').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.scrollBy(0, -60));
  await page.waitForTimeout(1200);
  const card = page.locator('#next-poster .gsap\\:poster\\/source img');
  const box = (await card.boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(box.y).toBeLessThan(viewport.height);
  if (!testInfo.project.use.isMobile) {
    await page.mouse.move(
      box.x + box.width / 2,
      Math.min(box.y + box.height / 2, viewport.height - 20),
    );
    await page.waitForTimeout(1200);
  }
  const frames = await page.evaluate(async () => {
    const source = document.querySelector<HTMLElement>('#next-poster .gsap\\:poster\\/source img')!;
    const destination = document.querySelector<HTMLElement>(
      '#next-poster .gsap\\:poster\\/destination img',
    )!;
    const bounds = (node: HTMLElement) => {
      const box = node.getBoundingClientRect();
      return [box.x + box.width / 2, box.y + box.height / 2, box.width, box.height];
    };
    const frames = [{ t: 0, scroll: scrollY, active: false, image: bounds(source) }];
    const start = performance.now();
    return new Promise<typeof frames>((resolve) => {
      const sample = () => {
        const active = destination.parentElement!.classList.contains('active');
        frames.push({
          t: performance.now() - start,
          scroll: scrollY,
          active,
          image: bounds(active ? destination : source),
        });
        if (performance.now() - start < 1000) requestAnimationFrame(sample);
        else resolve(frames);
      };
      requestAnimationFrame(sample);
      document.querySelector<HTMLElement>('#next-poster > a')!.click();
    });
  });
  await testInfo.attach('next-card-start.json', {
    body: JSON.stringify(frames),
    contentType: 'application/json',
  });
  const before = frames[0];
  const first = frames.find((frame) => frame.active)!;
  expect(first).toBeTruthy();
  for (const frame of [...frames.filter((frame) => !frame.active), first]) {
    expect(
      Math.abs(frame.scroll - before.scroll),
      'click does not force a scroll jump',
    ).toBeLessThan(2);
    expect(
      Math.abs(frame.image[0] - before.image[0]),
      'image center remains continuous horizontally',
    ).toBeLessThan(3);
    expect(
      Math.abs(frame.image[1] - before.image[1]),
      'image center remains continuous vertically',
    ).toBeLessThan(3);
  }
  for (const dimension of [2, 3])
    expect(
      Math.abs(first.image[dimension] / before.image[dimension] - 1),
      'first Flip frame preserves visible size',
    ).toBeLessThan(0.02);
  await expect(page).toHaveURL(/systems\/vercel-website/, { timeout: 15000 });
  expect(errors).toEqual([]);
});

test('discovery theme follows the filtered page and clearing the search', async ({ page }) => {
  await page.goto('/discover/?q=notion');
  const theme = page.locator('meta[name="theme-color"]');
  await expect(theme).toHaveCount(1);
  await expect(theme).toHaveAttribute('content', '#5D8BBA');
  await page.getByRole('button', { name: '清除搜索', exact: true }).click();
  await expect(theme).toHaveAttribute('content', '#51B37C');
});
