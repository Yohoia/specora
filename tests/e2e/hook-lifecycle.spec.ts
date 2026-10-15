import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/review-probe/');
});

test('debounced callback reports pending work, flushes it and cancels the next invocation', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Check pending', exact: true }).click();
  await expect(page.getByTestId('pending')).toHaveText('false');
  await page.getByRole('button', { name: 'Schedule', exact: true }).click();
  await page.getByRole('button', { name: 'Check pending', exact: true }).click();
  await expect(page.getByTestId('pending')).toHaveText('true');
  await page.getByRole('button', { name: 'Flush', exact: true }).click();
  await expect(page.getByTestId('deliveries')).toHaveText('[0]');
  await page.getByRole('button', { name: 'Schedule', exact: true }).click();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await page.getByRole('button', { name: 'Check pending', exact: true }).click();
  await expect(page.getByTestId('pending')).toHaveText('false');
  await page.waitForTimeout(1200);
  await expect(page.getByTestId('deliveries')).toHaveText('[0]');
});

for (const action of ['Toggle callback', 'Change callback', 'Change delay']) {
  test(`debounced callback discards pending work after ${action}`, async ({ page }) => {
    await page.getByRole('button', { name: 'Schedule', exact: true }).click();
    await page.getByRole('button', { name: action, exact: true }).click();
    await page.waitForTimeout(1200);
    await expect(page.getByTestId('deliveries')).toHaveText('[]');
    if (action === 'Toggle callback')
      await page.getByRole('button', { name: action, exact: true }).click();
    await page.getByRole('button', { name: 'Schedule', exact: true }).click();
    await page.getByRole('button', { name: 'Flush', exact: true }).click();
    await expect(page.getByTestId('deliveries')).toHaveText(
      action === 'Change callback' ? '[1]' : '[0]',
    );
  });
}

test('header rerenders do not allocate timelines and unmount releases its menu timeline', async ({
  page,
}) => {
  await page.waitForTimeout(1000);
  const count = async () => {
    await page.getByRole('button', { name: 'Count timelines', exact: true }).click();
    return Number(await page.getByTestId('timelines').textContent());
  };
  const before = await count();
  for (let render = 0; render < 10; render++) {
    await page.getByRole('button', { name: 'Rerender header', exact: true }).click();
  }
  expect(await count()).toBe(before);
  await page.getByRole('button', { name: 'Toggle header', exact: true }).click();
  expect(await count()).toBeLessThan(before);
  await page.getByRole('button', { name: 'Toggle header', exact: true }).click();
  expect(await count()).toBe(before);
});
