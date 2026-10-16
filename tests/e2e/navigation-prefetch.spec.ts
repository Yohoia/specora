import { expect, test } from '@playwright/test';

test('destination loading overlaps the exit animation instead of starting after it', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 15000 });
  const card = page.locator('#walk-path a[data-current="1"]');
  const destination = (await card.getAttribute('href'))!.replace(/\/$/, '');
  let started = 0;
  let requestedAt: number | undefined;
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith(destination))
      requestedAt ??= Date.now() - started;
  });
  started = Date.now();
  await card.click();
  await expect
    .poll(() => new URL(page.url()).pathname.replace(/\/$/, ''), { timeout: 15000 })
    .toBe(destination);
  expect(
    requestedAt,
    'destination should begin loading while the existing animation covers the page',
  ).toBeDefined();
  expect(
    requestedAt!,
    'do not wait for the whole exit before requesting the destination',
  ).toBeLessThan(1000);
});
