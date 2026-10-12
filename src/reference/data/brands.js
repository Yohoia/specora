// Original illustration/motion pairs, with published Specora content.
import originals from './posters';
export function makeBrandPosters(systems) {
  return systems.map((system, index) => ({
    ...originals[index % originals.length],
    id: index + 1,
    slug: system.slug,
    name: `${system.name}\nDesign`,
    location: new URL(system.source_url).hostname,
    description: system.summary.description,
    caption: system.summary.font_families.join(' / '),
    system,
  }));
}
