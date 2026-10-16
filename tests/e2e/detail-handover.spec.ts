import { test, expect } from '@playwright/test';

test.use({ video: 'retain-on-failure' });

for (const entry of ['home', 'next'] as const) {
  test(`${entry} card keeps every glyph settled after handover`, async ({
    page,
    browserName,
    isMobile,
  }, testInfo) => {
    if (entry === 'home') {
      await page.goto('/');
      await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 20000 });
      for (let index = 0; index < 3; index++) await page.keyboard.press('ArrowRight');
    } else {
      await page.goto('/systems/aesop/');
      await expect(page.locator('#poster-enter')).toHaveCSS('display', 'none', { timeout: 20000 });
      await page.locator('#next-poster').scrollIntoViewIfNeeded();
      await page.waitForTimeout(1200);
    }
    const samples = await page.evaluate(async (entry) => {
      const samples: {
        t: number;
        route: string;
        scroll: number;
        layer: string;
        chars: number[][];
        alpha: number;
        intro: boolean;
      }[] = [];
      const start = performance.now();
      return new Promise<typeof samples>((resolve) => {
        function sample() {
          const title = [
            document.querySelector<HTMLElement>('.reference-home-flip .gsap\\:name'),
            document.querySelector<HTMLElement>('#next-poster .reference-flip-titles .gsap\\:name'),
            document.querySelector<HTMLElement>('figure h1 .gsap\\:name'),
            document.querySelector<HTMLElement>('#poster-enter .gsap\\:name'),
          ].find((node) => node?.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }));
          if (title) {
            let alpha = 1;
            for (let node: HTMLElement | null = title; node; node = node.parentElement)
              alpha *= Number(getComputedStyle(node).opacity);
            const nodes = [
              ...title.parentElement!.querySelectorAll<HTMLElement>('.gsap\\:name'),
            ].flatMap((line) => {
              const chars = [...line.querySelectorAll<HTMLElement>('div')].filter(
                (node) => !node.childElementCount,
              );
              return chars.length ? chars : [line];
            });
            samples.push({
              t: performance.now() - start,
              route: location.pathname,
              scroll: scrollY,
              alpha,
              layer: title.closest('figure')
                ? 'detail'
                : title.closest('#poster-enter')
                  ? 'intro'
                  : 'transition',
              chars: nodes.map((node) => {
                const box = node.getBoundingClientRect();
                return [box.x, box.y, box.width, box.height];
              }),
              intro: !!document
                .querySelector<HTMLElement>('#poster-enter')
                ?.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }),
            });
          }
          if (performance.now() - start < 10000) requestAnimationFrame(sample);
          else resolve(samples);
        }
        requestAnimationFrame(sample);
        document
          .querySelector<HTMLElement>(
            entry === 'home' ? '#walk-path a[data-current="4"]' : '#next-poster > a',
          )!
          .click();
      });
    }, entry);
    await testInfo.attach('detail-glyph-handover.json', {
      body: JSON.stringify(samples),
      contentType: 'application/json',
    });
    const detail = samples.filter((frame) => frame.layer === 'detail' && frame.scroll === 0);
    expect(detail.length).toBeGreaterThan(100);
    expect(detail.every((frame) => !frame.intro)).toBe(true);
    const last = detail.at(-1)!;
    expect(last.route).toMatch(entry === 'home' ? /aesop/ : /vercel/);
    expect(
      detail.every((frame) => frame.chars.length === last.chars.length),
      'no second split/render after the title is visible',
    ).toBe(true);
    expect(
      Math.max(
        ...detail.flatMap((frame) =>
          frame.chars.flatMap((char, index) =>
            char.map((value, edge) => Math.abs(value - last.chars[index][edge])),
          ),
        ),
      ),
      'every title glyph stays still after the detail takes over',
    ).toBeLessThan(3);
    expect(Math.min(...detail.map((frame) => frame.alpha))).toBeGreaterThan(0.99);
    // Resetting navigation must not disable the hero's normal scroll animation.
    const glyph = page.locator('figure h1 .gsap\\:name > div').first();
    const before = await glyph.evaluate(
      (node) => new DOMMatrix(getComputedStyle(node).transform).m42,
    );
    if (browserName === 'webkit' && isMobile) {
      // Mobile WebKit does not implement Playwright's mouse.wheel API.
      await page.evaluate(() => window.scrollBy(0, 180));
    } else await page.mouse.wheel(0, 180);
    await expect
      .poll(() => glyph.evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).m42))
      .toBeLessThan(before - 5);
  });
}
