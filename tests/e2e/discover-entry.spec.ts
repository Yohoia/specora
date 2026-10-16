import { expect, test } from '@playwright/test';

for (const changeBrand of [false, true]) {
  test(`discover entry animates live title and stamp (${changeBrand ? 'different' : 'initial'} brand)`, async ({
    page,
  }, testInfo) => {
    // The gallery shuffles its brands; keep the clicked-card scenario repeatable.
    await page.addInitScript(() => {
      let seed = 12345;
      Math.random = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
    });
    await page.goto('/discover/');
    await expect(page.locator('output')).toContainText('6 个品牌');
    if (!changeBrand) {
      await page.getByRole('textbox', { name: '搜索品牌、字体或风格' }).fill('Linear');
      await expect(page.locator('output')).toContainText('1 个品牌');
    }
    await page.waitForTimeout(1800);

    const frames = await page.evaluate(async (changeBrand) => {
      const destination = '.gsap\\:poster\\/destination';
      const initialId = document.querySelector(destination)!.getAttribute('data-flip-id');
      const source = [...document.querySelectorAll<HTMLElement>('.gsap\\:slide')].find((node) => {
        const box = (node.querySelector('article') ?? node).getBoundingClientRect();
        const id = node.querySelector('.gsap\\:poster\\/source')!.getAttribute('data-flip-id');
        return (
          (changeBrand ? id !== initialId : id === initialId) &&
          box.left >= 0 &&
          box.top >= 65 &&
          box.right <= innerWidth &&
          box.bottom <= innerHeight - 16
        );
      });
      if (!source) throw new Error('No fully visible card for the requested brand');
      const samples: {
        t: number;
        active: boolean;
        titleY: number;
        stampAlpha: number;
        imageWidth: number;
      }[] = [];
      const start = performance.now();
      return await new Promise<typeof samples>((resolve) => {
        const sample = () => {
          const title = document.querySelector<HTMLElement>(
            '#page-content .reference-flip-titles .gsap\\:name',
          );
          const stamp = document.querySelector<SVGGElement>(
            '#page-content .gsap\\:stamp\\/destination g',
          );
          const poster = document.querySelector<HTMLElement>(`#page-content ${destination}`);
          if (!title || !stamp || !poster) return resolve(samples);
          samples.push({
            t: performance.now() - start,
            active: title.classList.contains('active'),
            titleY: title.getBoundingClientRect().y,
            stampAlpha: Number(getComputedStyle(stamp).opacity),
            imageWidth: poster.getBoundingClientRect().width,
          });
          if (performance.now() - start < 3400) requestAnimationFrame(sample);
          else resolve(samples);
        };
        requestAnimationFrame(sample);
        source.click();
      });
    }, changeBrand);

    await testInfo.attach('discover-entry-frames.json', {
      body: JSON.stringify(frames),
      contentType: 'application/json',
    });
    const active = frames.filter((frame) => frame.active);
    expect(active.length).toBeGreaterThan(10);
    expect
      .soft(
        Math.abs(active[0].titleY - active.at(-1)!.titleY),
        'title enters instead of appearing at its final position',
      )
      .toBeGreaterThan(100);
    expect
      .soft(
        active.filter((frame) => frame.stampAlpha > 0.2 && frame.stampAlpha < 0.8).length,
        'stamp fades over multiple frames',
      )
      .toBeGreaterThan(3);
    expect
      .soft(active.at(-1)!.stampAlpha, 'stamp finishes fading before detail handoff')
      .toBeLessThan(0.1);
    await expect(page).toHaveURL(/systems\//);
  });
}
