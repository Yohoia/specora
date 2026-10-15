import { FIXTURE_CONTENT_ROOT } from '../fixtures/content-root';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import type { BrandPoster } from '../../src/lib/atlas/types';
import { makeBrandPosters } from '../../src/lib/atlas/data/brands';
import { listSystems } from '../../src/lib/content/node';
import BrandDetail from '../../src/components/atlas/detail/BrandDetail';

const fixture = vi.hoisted(() => ({ items: [] as BrandPoster[] }));
vi.mock('../../src/components/atlas/shell/AtlasProvider', () => ({
  useAtlasItems: () => fixture.items,
}));

it('omits the next-brand card when only the current brand exists', () => {
  fixture.items = makeBrandPosters(listSystems(FIXTURE_CONTENT_ROOT).slice(0, 1));
  const html = renderToString(
    createElement(BrandDetail, { slug: fixture.items[0].slug }, 'Specification'),
  );
  expect(html).toContain('Specification');
  expect(html.includes('id="next-poster"')).toBe(false);
});

it('retains navigation to a different brand when multiple brands exist', () => {
  fixture.items = makeBrandPosters(listSystems(FIXTURE_CONTENT_ROOT).slice(0, 2));
  const html = renderToString(
    createElement(BrandDetail, { slug: fixture.items[0].slug }, 'Specification'),
  );
  expect(html).toContain('id="next-poster"');
  expect(html).toContain(`href="/systems/${fixture.items[1].slug}"`);
});
