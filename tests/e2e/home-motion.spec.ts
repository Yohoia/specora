import { test, expect } from '@playwright/test';

test('non-first home card keeps its own title throughout the transition', async ({
  page,
}, testInfo) => {
  await page.goto('/');
  await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 20000 });
  for (let index = 0; index < 3; index++) await page.keyboard.press('ArrowRight');
  const aesop = page.locator('#walk-path a[href="/systems/aesop"][data-current="4"]');
  await expect(aesop).not.toHaveClass(/pointer-events-none/);
  const names = await page.evaluate(async () => {
    const names: string[] = [];
    const started = performance.now();
    return new Promise<string[]>((resolve) => {
      function sample() {
        const transitionName = document.querySelector<HTMLElement>(
          '.reference-home-flip .gsap\\:name',
        );
        const detailName = document.querySelector<HTMLElement>('figure h1 .gsap\\:name');
        const visible = [transitionName, detailName].find((node) =>
          node?.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }),
        );
        if (visible) names.push(visible.textContent!.trim());
        if (performance.now() - started > 4000) resolve(names);
        else requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
      document
        .querySelector<HTMLElement>('#walk-path a[href="/systems/aesop"][data-current="4"]')!
        .click();
    });
  });
  await testInfo.attach('brand-transition-titles.json', {
    body: JSON.stringify(names),
    contentType: 'application/json',
  });
  expect(names.length).toBeGreaterThan(5);
  expect([...new Set(names)], 'all visible title frames match the clicked brand').toEqual([
    'Aesop',
  ]);
  await expect(page).toHaveURL(/systems\/aesop/);
});

test('first home entrance hands the stamp to the deck without a jump', async ({
  page,
}, testInfo) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const { frames, stillFlippingAtHandover } = await page.evaluate(async () => {
    const samples: { t: number; layer: string; box: number[]; flipping: boolean }[] = [];
    const start = performance.now();
    let completedAt = 0;
    let stillFlippingAtHandover = true;
    window.addEventListener(
      'menu-enter',
      () => {
        stillFlippingAtHandover = !!document.querySelector('#home-enter .flipping');
      },
      { once: true },
    );
    return new Promise<{ frames: typeof samples; stillFlippingAtHandover: boolean }>((resolve) => {
      function sample() {
        const entry = document.querySelector('#home-enter');
        const destination = entry?.querySelector<HTMLElement>(
          '.gsap\\:poster\\/destination.active',
        );
        const fullScreen = entry?.querySelector<HTMLElement>('.gsap\\:poster\\/source');
        const deck = document.querySelector<HTMLElement>(
          '#walk-path a[data-current="1"] .gsap\\:poster\\/source',
        );
        const node = destination ?? (entry ? fullScreen : deck);
        if (node) {
          const box = node.getBoundingClientRect();
          samples.push({
            t: performance.now() - start,
            layer: destination ? 'entrance' : entry ? 'fullscreen' : 'deck',
            box: [box.x, box.y, box.width, box.height],
            flipping: node.classList.contains('flipping'),
          });
        }
        if (!entry && !completedAt) completedAt = performance.now();
        if (
          (completedAt && performance.now() - completedAt > 400) ||
          performance.now() - start > 15000
        )
          resolve({ frames: samples, stillFlippingAtHandover });
        else requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    });
  });
  await testInfo.attach('home-entrance.json', {
    body: JSON.stringify(frames),
    contentType: 'application/json',
  });
  const lastEntrance = frames.findLast((frame) => frame.layer === 'entrance')!;
  const lastFullscreen = frames.findLast((frame) => frame.layer === 'fullscreen')!;
  const firstEntrance = frames.find((frame) => frame.layer === 'entrance')!;
  const firstDeck = frames.find((frame) => frame.layer === 'deck')!;
  expect(lastEntrance).toBeTruthy();
  expect(firstDeck).toBeTruthy();
  expect(
    Math.abs(firstEntrance.box[2] - lastFullscreen.box[2]) / lastFullscreen.box[2],
    'no initial size snap when the image enters the scaled stage',
  ).toBeLessThan(0.02);
  expect(
    Math.abs(firstEntrance.box[3] - lastFullscreen.box[3]) / lastFullscreen.box[3],
  ).toBeLessThan(0.02);
  expect(stillFlippingAtHandover, 'finish the image animation before removing its layer').toBe(
    false,
  );
  expect(
    Math.max(...lastEntrance.box.map((edge, index) => Math.abs(edge - firstDeck.box[index]))),
    'entrance and deck match at handover',
  ).toBeLessThan(3);
});

test('home poster image remains continuous while opening a detail', async ({ page }, testInfo) => {
  await page.goto('/');
  await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 20000 });
  const current = page.locator('#walk-path a[data-current="1"]');
  const destination = (await current.getAttribute('href'))!.replace(/\/$/, '');
  await current.hover();
  const source = await current.locator('.gsap\\:poster\\/source img').boundingBox();
  const frames = await page.evaluate(async () => {
    const samples: {
      t: number;
      route: string;
      box: number[] | null;
      ready: boolean;
      titleVisible: boolean;
    }[] = [];
    const start = performance.now();
    return new Promise<typeof samples>((resolve) => {
      function sample() {
        const image = [
          ...document.querySelectorAll<HTMLImageElement>(
            '.gsap\\:poster\\/destination img, figure > img',
          ),
        ].find((node) => node.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }));
        const box = image?.getBoundingClientRect();
        samples.push({
          t: performance.now() - start,
          route: location.pathname,
          box: box ? [box.left, box.top, box.width, box.height] : null,
          ready: !!image?.complete && image.naturalWidth > 0,
          titleVisible: [
            ...document.querySelectorAll<HTMLElement>(
              '.reference-home-flip .gsap\\:title\\/destination.gsap\\:name',
            ),
          ].some((node) => {
            if (!node.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))
              return false;
            let alpha = 1;
            for (let parent: HTMLElement | null = node; parent; parent = parent.parentElement)
              alpha *= Number(getComputedStyle(parent).opacity);
            // A crossfade begins at a nearly transparent fraction; measure perceptible text.
            return alpha >= 0.1;
          }),
        });
        if (performance.now() - start < 4000) requestAnimationFrame(sample);
        else resolve(samples);
      }
      requestAnimationFrame(sample);
      document.querySelector<HTMLElement>('#walk-path a[data-current="1"]')!.click();
    });
  });
  await testInfo.attach('poster-motion.json', {
    body: JSON.stringify({ source, frames }),
    contentType: 'application/json',
  });
  const visible = frames.filter((frame) => frame.box);
  const initial = visible[0];
  // A scaled gallery must hand over the visible image size, not its unscaled layout size.
  expect(Math.abs(initial.box![2] - source!.width) / source!.width).toBeLessThan(0.06);
  expect(Math.abs(initial.box![3] - source!.height) / source!.height).toBeLessThan(0.06);
  expect(visible.length).toBeGreaterThan(30);
  expect(visible.every((frame) => frame.ready)).toBe(true);
  const firstDetailTitle = frames.find((frame) => frame.titleVisible)!;
  expect(firstDetailTitle.box![2]).toBeGreaterThan(source!.width * 1.05);
  const steps = visible.slice(1).flatMap((frame, index) => {
    const before = visible[index];
    return frame.t - before.t < 30
      ? [Math.max(...frame.box!.map((value, edge) => Math.abs(value - before.box![edge])))]
      : [];
  });
  expect(Math.max(...steps)).toBeLessThan(page.viewportSize()!.height * 0.15);
  const handover = frames.filter((frame) => frame.t >= initial.t);
  const lastVisibleBeforeRoute = handover.findLast((frame) => frame.route === '/' && frame.box)!;
  const firstVisibleDetail = handover.find((frame) => frame.route !== '/' && frame.box)!;
  expect(firstVisibleDetail.t - lastVisibleBeforeRoute.t).toBeLessThan(100);
  await expect.poll(() => new URL(page.url()).pathname.replace(/\/$/, '')).toBe(destination);
});

test('home shows three complete stamps beside the brand introduction', async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const sizes =
    testInfo.project.name === 'desktop'
      ? [
          { width: 1440, height: 1000 },
          { width: 1280, height: 720 },
          { width: 1024, height: 768 },
          { width: 589, height: 763 },
        ]
      : [
          { width: 390, height: 664 },
          { width: 375, height: 667 },
        ];
  await page.goto('/');
  await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 20000 });
  for (const size of sizes) {
    await page.setViewportSize(size);
    await expect
      .poll(
        () =>
          page.locator('#walk-path > a').evaluateAll((slides) => {
            const intro = document.querySelector('.reference-home-intro')!.getBoundingClientRect();
            return slides
              .filter(
                (slide) =>
                  getComputedStyle(slide).visibility === 'visible' &&
                  Number(getComputedStyle(slide).opacity) > 0.95,
              )
              .map((slide) => {
                const box = slide.querySelector('article')!.getBoundingClientRect();
                return (
                  box.left >= 0 &&
                  box.top >= 0 &&
                  box.right <= innerWidth &&
                  box.bottom <= innerHeight &&
                  !(
                    box.left < intro.right &&
                    box.right > intro.left &&
                    box.top < intro.bottom &&
                    box.bottom > intro.top
                  )
                );
              });
          }),
        { message: `${size.width}×${size.height}: all three stamps are complete` },
      )
      .toEqual([true, true, true]);
  }
});
