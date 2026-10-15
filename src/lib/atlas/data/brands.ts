// Original illustration/motion pairs, with published Specora content.
import type { Summary } from '@/lib/content/schema';
import type { BrandPoster } from '@/lib/atlas/types';
import originals from './posters';
export function makeBrandPosters(systems: Summary[]): BrandPoster[] {
  return systems.map((system, index) => ({
    ...originals[index % originals.length],
    ...(system.artwork
      ? {
          image: system.artwork.image,
          bg: system.artwork.background,
          fg: system.artwork.foreground,
        }
      : {}),
    id: index + 1,
    slug: system.slug,
    name: `${system.name}\nDesign`,
    location: new URL(system.source_url).hostname,
    description: system.summary.description,
    caption: system.summary.font_families.join(' / '),
    system,
  }));
}

export function filterBrandPosters(items: BrandPoster[], query: string): BrandPoster[] {
  const search = query.trim().toLowerCase();
  return items.filter(({ system }) =>
    [
      system.name,
      system.category,
      system.summary.description,
      ...system.summary.tags,
      ...system.summary.font_families,
    ]
      .join(' ')
      .toLowerCase()
      .includes(search),
  );
}
