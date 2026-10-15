import { FIXTURE_CONTENT_ROOT } from '../fixtures/content-root';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { expect, it } from 'vitest';
import HomePage from '../../src/components/atlas/home/HomePage';
import { makeBrandPosters } from '../../src/lib/atlas/data/brands';
import { listSystems } from '../../src/lib/content/node';

it.each([0, 1, 2])('renders a home with %i published brands', (count) => {
  const items = makeBrandPosters(listSystems(FIXTURE_CONTENT_ROOT).slice(0, count));
  const html = renderToString(createElement(HomePage, { posterItems: items }));
  if (count === 0) expect(html).toContain('暂无已发布的品牌规范');
  else {
    expect(html).toContain(`/systems/${items[0].slug}`);
    expect(html).not.toContain('/systems/undefined');
  }
});
