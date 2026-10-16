import { expect, test } from '@playwright/test';

test('home entrance preserves the actual artwork crop when shrinking starts', async ({
  page,
}, testInfo) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const frames = await page.evaluate(async () => {
    const frames: { layer: string; artwork: number[] }[] = [];
    return new Promise<typeof frames>((resolve) => {
      function sample() {
        const entry = document.querySelector('#home-enter');
        const image = [...document.querySelectorAll<HTMLImageElement>('#home-enter img')]
          .reverse()
          .find((node) => node.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }));
        if (image?.naturalWidth) {
          const box = image.getBoundingClientRect();
          // object-fit: cover paints beyond the element's box. Compare the
          // artwork itself, including its zoom and crop, not only the Flip shell.
          const scale = Math.max(box.width / image.naturalWidth, box.height / image.naturalHeight);
          const width = image.naturalWidth * scale;
          const height = image.naturalHeight * scale;
          frames.push({
            layer: image.closest('.reference-home-entry-stage') ? 'shrinking' : 'fullscreen',
            artwork: [
              box.x + (box.width - width) / 2,
              box.y + (box.height - height) / 2,
              width,
              height,
            ],
          });
        }
        if (!entry) resolve(frames);
        else requestAnimationFrame(sample);
      }
      sample();
    });
  });
  await testInfo.attach('home-artwork-crop.json', {
    body: JSON.stringify(frames),
    contentType: 'application/json',
  });
  const before = frames.findLast((frame) => frame.layer === 'fullscreen')!;
  const after = frames.find((frame) => frame.layer === 'shrinking')!;
  expect(before).toBeTruthy();
  expect(after).toBeTruthy();
  expect(
    Math.max(...before.artwork.map((v, i) => Math.abs(v - after.artwork[i]))),
    'no zoom/crop reset when the shrinking image replaces the fullscreen image',
  ).toBeLessThan(3);
});

test('home entrance hands over settled stamp decorations as well as the image', async ({
  page,
}, testInfo) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const frames = await page.evaluate(async () => {
    const frames: { entering: boolean; boxes: number[][] }[] = [];
    return new Promise<typeof frames>((resolve) => {
      function sample() {
        const entering = !!document.querySelector('#home-enter');
        const groups = document.querySelectorAll<SVGGraphicsElement>(
          entering
            ? '#home-enter .gsap\\:stamp\\/destination g'
            : '#walk-path a[data-current="1"] .gsap\\:stamp\\/source g',
        );
        frames.push({
          entering,
          boxes: [...groups].map((node) => {
            const b = node.getBoundingClientRect();
            return [b.x, b.y, b.width, b.height];
          }),
        });
        if (!entering) resolve(frames);
        else requestAnimationFrame(sample);
      }
      sample();
    });
  });
  await testInfo.attach('home-stamp-handover.json', {
    body: JSON.stringify(frames),
    contentType: 'application/json',
  });
  const before = frames.findLast((frame) => frame.entering)!;
  const after = frames.find((frame) => !frame.entering)!;
  expect(before.boxes).toHaveLength(2);
  expect(after.boxes).toHaveLength(2);
  expect(
    Math.max(
      ...before.boxes.flatMap((box, i) => box.map((v, j) => Math.abs(v - after.boxes[i][j]))),
    ),
    'stamp lettering must not pop to a different position at handover',
  ).toBeLessThan(3);
});

test('home entrance defers carousel input until its first card has been handed over', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#home-enter h1')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await page.evaluate(() => window.dispatchEvent(new WheelEvent('wheel', { deltaY: 80 })));
  await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 15000 });
  const track = page.locator('#walk-path');
  expect(
    await track.evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).m41),
    'deck must still match the first brand, even if wheel/keyboard input arrives during entrance',
  ).toBe(0);
  await page.keyboard.press('ArrowRight');
  await expect
    .poll(() => track.evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).m41))
    .toBeLessThan(-10);
});
