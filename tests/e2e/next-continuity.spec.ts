import { test, expect } from '@playwright/test';

test.use({ video: 'retain-on-failure' });

for (const delay of [0, 700]) {
  test(`next card has no flash at handover (${delay}ms route delay)`, async ({
    page,
  }, testInfo) => {
    await page.goto('/systems/aesop-website/');
    await expect(page.locator('#poster-enter')).toHaveCSS('display', 'none', { timeout: 20000 });
    await page.locator('#next-poster').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    if (delay)
      await page.route(/\/systems\/vercel-website/, async (route) => {
        await new Promise((resolve) => setTimeout(resolve, delay));
        await route.continue();
      });
    const frames = await page.evaluate(async () => {
      const frames: {
        t: number;
        route: string;
        scroll: number;
        layer: string;
        boxes: number[][];
        image: number[];
        stamp: boolean;
        decoded: boolean;
      }[] = [];
      const start = performance.now();
      return new Promise<typeof frames>((resolve) => {
        function sample() {
          const overlay = document.querySelector<HTMLElement>(
            '#next-poster .reference-flip-titles .gsap\\:name',
          );
          const active = !!overlay?.checkVisibility({
            checkOpacity: true,
            checkVisibilityCSS: true,
          });
          const nodes = document.querySelectorAll<HTMLElement>(
            active
              ? '#next-poster .gsap\\:title\\/destination'
              : 'figure h1 .gsap\\:name, figure .gsap\\:text p',
          );
          const img = document.querySelector<HTMLImageElement>(
            active ? '#next-poster .gsap\\:poster\\/destination img' : 'figure > img',
          );
          const box = img?.getBoundingClientRect();
          frames.push({
            t: performance.now() - start,
            route: location.pathname,
            scroll: scrollY,
            layer: active ? 'transition' : 'detail',
            boxes: [...nodes].map((node) => {
              const range = document.createRange();
              range.selectNodeContents(node);
              const b = range.getBoundingClientRect();
              return [b.x, b.y, b.width, b.height];
            }),
            image: box ? [box.x, box.y, box.width, box.height] : [],
            decoded: !!img?.complete && !!img?.naturalWidth,
            stamp: [
              ...document.querySelectorAll<SVGGElement>(
                '#next-poster .gsap\\:stamp\\/destination g',
              ),
            ].some((g) => {
              const b = g.getBoundingClientRect();
              return (
                active &&
                g.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
                b.bottom > 0 &&
                b.top < innerHeight &&
                b.right > 0 &&
                b.left < innerWidth
              );
            }),
          });
          if (performance.now() - start < 6000) requestAnimationFrame(sample);
          else resolve(frames);
        }
        requestAnimationFrame(sample);
        document.querySelector<HTMLElement>('#next-poster > a')!.click();
      });
    });
    await testInfo.attach('next-handover-frames.json', {
      body: JSON.stringify(frames),
      contentType: 'application/json',
    });
    const before = frames.filter((f) => f.layer === 'transition').at(-1)!;
    const after = frames.find((f) => f.route.includes('vercel-website'))!;
    expect(before).toBeTruthy();
    expect(after).toBeTruthy();
    expect(before.boxes).toHaveLength(3);
    expect(after.boxes).toHaveLength(3);
    for (let line = 0; line < 3; line++)
      expect(
        Math.max(...before.boxes[line].map((v, e) => Math.abs(v - after.boxes[line][e]))),
        `title/url ${line} matches at handover`,
      ).toBeLessThan(3);
    expect(
      Math.max(...before.image.map((v, e) => Math.abs(v - after.image[e]))),
      'image matches at handover',
    ).toBeLessThan(3);
    expect(before.stamp, 'stamp lettering leaves before handover').toBe(false);
    expect(frames.filter((f) => f.layer === 'transition').every((f) => f.decoded)).toBe(true);
    expect(
      frames.some((f) => f.scroll === 0 && f.route.includes('aesop') && f.layer === 'detail'),
      'completed overlay covers outgoing scroll reset',
    ).toBe(false);
  });
}
