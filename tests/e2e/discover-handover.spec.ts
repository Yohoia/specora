import { expect, test } from '@playwright/test';

test.use({ video: 'retain-on-failure' });

test('discover handoff keeps poster, title and stamp lettering continuous', async ({
  page,
}, testInfo) => {
  await page.goto('/discover/');
  await expect(page.locator('output')).toContainText('6 个品牌');
  await page.waitForTimeout(1600);
  const search = page.getByRole('textbox', { name: '搜索品牌、字体或风格' });
  await search.fill('Linear');
  await expect(page.locator('output')).toContainText('1 个品牌');
  await page.waitForTimeout(1800);

  const frames = await page.evaluate(async () => {
    const source = [...document.querySelectorAll<HTMLElement>('.gsap\\:slide')]
      .map((node) => ({ node, box: node.querySelector('article')!.getBoundingClientRect() }))
      .find(
        ({ box }) =>
          box.left >= 0 &&
          box.top >= 65 &&
          box.right <= innerWidth &&
          box.bottom <= innerHeight - 16,
      )?.node;
    const samples: {
      t: number;
      route: string;
      layer: 'transition' | 'handoff' | 'detail';
      title: number[];
      image: number[];
      stampAlpha: number;
      handoffAlpha: number | null;
    }[] = [];

    const textBox = (node: Element | null | undefined) => {
      if (!node) return [];
      const range = document.createRange();
      range.selectNodeContents(node);
      const box = range.getBoundingClientRect();
      return [box.x, box.y, box.width, box.height];
    };
    const handoffVisible = (node: HTMLElement | null) =>
      !!node &&
      getComputedStyle(node).display !== 'none' &&
      Number(getComputedStyle(node).opacity) > 0.01;

    const start = performance.now();
    const sample = () => {
      const onDiscover = location.pathname.replace(/\/$/, '') === '/discover';
      const handoff = document.querySelector<HTMLElement>('#discover-handoff');
      const useHandoff = !onDiscover && handoffVisible(handoff);
      const title = document.querySelector<HTMLElement>(
        onDiscover
          ? '#page-content .reference-flip-titles .gsap\\:title\\/destination.gsap\\:name'
          : useHandoff
            ? '#discover-handoff .reference-flip-titles .gsap\\:title\\/destination.gsap\\:name'
            : 'figure h1 .gsap\\:name',
      );
      const image = document.querySelector<HTMLImageElement>(
        onDiscover
          ? '#page-content .gsap\\:poster\\/destination img'
          : useHandoff
            ? '#discover-handoff .gsap\\:poster\\/destination img'
            : 'figure > img',
      );
      const stamp = document.querySelector<SVGGElement>(
        '#page-content .gsap\\:stamp\\/destination g',
      );
      const imageBox = image?.getBoundingClientRect();
      samples.push({
        t: Math.round(performance.now() - start),
        route: location.pathname,
        layer: onDiscover ? 'transition' : useHandoff ? 'handoff' : 'detail',
        title: textBox(title),
        image: imageBox ? [imageBox.x, imageBox.y, imageBox.width, imageBox.height] : [],
        stampAlpha: stamp ? Number(getComputedStyle(stamp).opacity) : 0,
        handoffAlpha: handoff ? Number(getComputedStyle(handoff).opacity) : null,
      });
    };

    await new Promise<void>((resolve) => {
      const sampler = window.setInterval(sample, 16);
      window.setTimeout(() => {
        window.clearInterval(sampler);
        resolve();
      }, 6000);
      sample();
      source?.click();
    });
    return samples;
  });

  await testInfo.attach('discover-handover-frames.json', {
    body: JSON.stringify(frames),
    contentType: 'application/json',
  });
  await expect(page).toHaveURL(/systems\/linear\/?\?q=Linear/);
  const transition = frames.filter((frame) => frame.layer === 'transition');
  const handoff = frames.filter((frame) => frame.layer === 'handoff');
  const before = transition.findLast((frame) => frame.image.length === 4)!;
  const after = handoff.find((frame) => frame.image.length === 4)!;
  expect(before).toBeTruthy();
  expect(after).toBeTruthy();
  expect(
    Math.max(...before.title.map((value, index) => Math.abs(value - after.title[index]))),
    'title matches at the discover handoff',
  ).toBeLessThan(3);
  expect(
    Math.max(...before.image.map((value, index) => Math.abs(value - after.image[index]))),
    'image matches at the discover handoff',
  ).toBeLessThan(3);
  expect(
    transition.some((frame) => frame.stampAlpha > 0.5),
    'stamp starts visible',
  ).toBe(true);
  expect(
    transition.findLast((frame) => frame.layer === 'transition')!.stampAlpha,
    'stamp fades out before handoff',
  ).toBeLessThan(0.1);
  expect(
    transition.filter((frame) => frame.stampAlpha > 0.2 && frame.stampAlpha < 0.8).length,
    'stamp fades gradually',
  ).toBeGreaterThan(3);
  expect(handoff.length, 'handoff covers the first detail frames').toBeGreaterThan(3);
  expect(handoff[0].handoffAlpha).toBeGreaterThan(0.9);
  expect(handoff.at(-1)!.handoffAlpha).toBeLessThan(0.1);
  await expect(page.locator('#discover-handoff')).toHaveCSS('display', 'none');
});
