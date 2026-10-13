import { test, expect } from '@playwright/test';
import fs from 'node:fs';

test('short home drag releases the current card for navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 20000 });
  const card = page.locator('#walk-path > a[data-current="1"]');
  const box = (await card.locator('article').boundingBox())!;
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 6, y);
  await page.mouse.up();
  await expect(page.locator('#walk-path')).toHaveCSS('pointer-events', 'auto');
  await card.click();
  await expect(page).toHaveURL(/systems\/linear-website/);
});

test('browser Back and Forward retain the selected home brand', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 20000 });
  for (let step = 0; step < 3; step++) {
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(200);
  }
  const selected = page.locator('#walk-path > a[href="/systems/aesop-website"]');
  await expect(selected).not.toHaveClass(/pointer-events-none/);
  await selected.click();
  await expect(page).toHaveURL(/systems\/aesop-website/);
  await page.goBack();
  await expect(page).toHaveURL('http://127.0.0.1:4173/');
  await expect(selected).not.toHaveClass(/pointer-events-none/);
  await page.goForward();
  await expect(page).toHaveURL(/systems\/aesop-website/);
  await page.goBack();
  await expect(selected).not.toHaveClass(/pointer-events-none/);
  await selected.click();
  await expect(page).toHaveURL(/systems\/aesop-website/);
  expect(errors).toEqual([]);
});

for (const cancel of ['blur', 'touchcancel'] as const) {
  test(`home restores card interaction after ${cancel}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 20000 });
    await page.evaluate((cancel) => {
      const section = document.querySelector<HTMLElement>('#page-content')!;
      const touch = new Touch({ identifier: 1, target: section, clientX: 100, clientY: 200 });
      const moved = new Touch({ identifier: 1, target: section, clientX: 110, clientY: 200 });
      section.dispatchEvent(new TouchEvent('touchstart', { touches: [touch], bubbles: true }));
      section.dispatchEvent(new TouchEvent('touchmove', { touches: [moved], bubbles: true }));
      if (cancel === 'blur') window.dispatchEvent(new Event('blur'));
      else
        section.dispatchEvent(
          new TouchEvent('touchcancel', { changedTouches: [moved], bubbles: true }),
        );
    }, cancel);
    await expect(page.locator('#walk-path')).toHaveCSS('pointer-events', 'auto');
    await page.locator('#walk-path > a[data-current="1"]').click();
    await expect(page).toHaveURL(/systems\/linear-website/);
  });
}

test('copied primary stylesheet preserves source bytes and recreates the sample', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/systems/linear-website/');
  await expect(page.locator('#poster-enter')).toHaveCSS('display', 'none', { timeout: 12000 });
  await page.getByRole('button', { name: '主按钮', exact: true }).click();
  const css = await page.evaluate(() => navigator.clipboard.readText());
  const system = JSON.parse(fs.readFileSync('content/systems/linear-website/system.json', 'utf8'));
  expect(css).toBe(
    fs.readFileSync(
      `content/systems/linear-website/versions/${system.current_version}/theme.css`,
      'utf8',
    ),
  );
  const independent = await context.newPage();
  try {
    await independent.setContent('<button class="button-primary">Example</button>');
    await independent.addStyleTag({ content: css });
    await expect(independent.locator('button')).toHaveCSS('background-color', 'rgb(94, 106, 210)');
    await expect(independent.locator('button')).toHaveCSS('border-radius', '5px');
  } finally {
    await independent.close();
  }
});
