import { test, expect } from '@playwright/test';

test.use({ video: 'retain-on-failure' });

for (const [slug, steps] of [
  ['linear-website', 0],
  ['aesop-website', 3],
  ['spotify-website', 5],
] as const) {
  test(`${slug}: visible detail titles move continuously with the opening image`, async ({
    page,
  }, testInfo) => {
    await page.goto('/');
    await expect(page.locator('#home-enter')).toHaveCount(0, { timeout: 20000 });
    for (let index = 0; index < steps; index++) await page.keyboard.press('ArrowRight');
    const card = page.locator(`#walk-path a[data-current="${steps + 1}"]`);
    // Non-first brands are clicked while the gallery is still moving.
    if (!steps) await card.hover();
    await expect(card).not.toHaveClass(/pointer-events-none/);
    const frames = await page.evaluate(async (index) => {
      const frames: {
        t: number;
        route: string;
        name: string;
        alpha: number;
        box: number[];
        textBoxes: number[][];
        transform: string;
        image: number[];
        stampVisible: boolean;
        titleCoverage: number;
      }[] = [];
      const started = performance.now();
      return new Promise<typeof frames>((resolve) => {
        function sample() {
          const title = [
            document.querySelector<HTMLElement>('.reference-home-flip .gsap\\:name'),
            document.querySelector<HTMLElement>('figure h1 .gsap\\:name'),
          ].find((node) => node?.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }));
          const image = [
            ...document.querySelectorAll<HTMLImageElement>(
              '.reference-home-flip .gsap\\:poster\\/destination img, figure > img',
            ),
          ].find((node) => node.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }));
          if (title && image) {
            const visibleAlpha = (element: HTMLElement | null) => {
              if (!element?.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))
                return 0;
              let alpha = 1;
              for (let node: HTMLElement | null = element; node; node = node.parentElement)
                alpha *= Number(getComputedStyle(node).opacity);
              return alpha;
            };
            const alpha = visibleAlpha(title);
            const range = document.createRange();
            range.selectNodeContents(title);
            const box = range.getBoundingClientRect();
            const bounds = image.getBoundingClientRect();
            const textNodes = document.querySelectorAll<HTMLElement>(
              title.closest('.reference-home-flip')
                ? '.reference-home-flip .gsap\\:title\\/destination'
                : 'figure h1 .gsap\\:name, figure .gsap\\:text p',
            );
            frames.push({
              t: performance.now() - started,
              route: location.pathname,
              name: title.textContent!,
              alpha,
              titleCoverage:
                visibleAlpha(
                  document.querySelector<HTMLElement>(
                    `.reference-home-titles [data-current="${index}"] .gsap\\:name`,
                  ),
                ) +
                visibleAlpha(
                  document.querySelector<HTMLElement>('.reference-home-flip .gsap\\:name'),
                ),
              box: [box.x, box.y, box.width, box.height],
              textBoxes: [...textNodes].map((node) => {
                const range = document.createRange();
                range.selectNodeContents(node);
                const box = range.getBoundingClientRect();
                return [box.x, box.y, box.width, box.height];
              }),
              transform: getComputedStyle(title).transform,
              image: [bounds.x, bounds.y, bounds.width, bounds.height],
              stampVisible: [
                ...document.querySelectorAll<SVGGElement>(
                  '.reference-home-flip .gsap\\:stamp\\/destination g',
                ),
              ].some((group) => {
                const box = group.getBoundingClientRect();
                return (
                  group.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
                  box.bottom > 0 &&
                  box.top < innerHeight &&
                  box.right > 0 &&
                  box.left < innerWidth
                );
              }),
            });
          }
          if (performance.now() - started < 4000) requestAnimationFrame(sample);
          else resolve(frames);
        }
        requestAnimationFrame(sample);
        document.querySelector<HTMLElement>(`#walk-path a[data-current="${index}"]`)!.click();
        if (index === 6) {
          // Input during the desktop's exit delay must not replace the clicked brand.
          setTimeout(
            () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' })),
            120,
          );
        }
      });
    }, steps + 1);
    await testInfo.attach('visible-title-motion.json', {
      body: JSON.stringify(frames),
      contentType: 'application/json',
    });
    const entering = frames.filter((frame) => frame.route === '/' && frame.alpha > 0.1);
    expect(entering.length).toBeGreaterThan(10);
    const first = entering[0];
    const last = entering.at(-1)!;
    expect([...new Set(frames.map((frame) => frame.name.trim()))]).toEqual([
      slug === 'linear-website' ? 'Linear' : slug === 'aesop-website' ? 'Aesop' : 'Spotify',
    ]);
    expect(
      Math.min(
        ...frames.filter((frame) => frame.route === '/').map((frame) => frame.titleCoverage),
      ),
      'the title must stay visible while it transfers; no hide-then-flash gap',
    ).toBeGreaterThan(0.9);
    expect(
      last.stampVisible,
      'decorative stamp lettering must leave before the detail page takes over',
    ).toBe(false);
    expect(
      Math.max(...first.box.map((value, edge) => Math.abs(value - last.box[edge]))),
      'the visible title must animate, rather than fade at its final position',
    ).toBeGreaterThan(20);
    const settled = frames.find((frame) => frame.route !== '/')!;
    expect(last.textBoxes).toHaveLength(3);
    expect(settled.textBoxes).toHaveLength(3);
    for (let line = 0; line < 3; line++) {
      expect(
        Math.max(
          ...last.textBoxes[line].map((value, edge) =>
            Math.abs(value - settled.textBoxes[line][edge]),
          ),
        ),
        `title line ${line + 1} / website text must match at handover`,
      ).toBeLessThan(3);
    }
    expect(
      Math.max(...last.box.map((value, edge) => Math.abs(value - settled.box[edge]))),
      'the real detail title must match the animated title at handover',
    ).toBeLessThan(3);
  });
}
