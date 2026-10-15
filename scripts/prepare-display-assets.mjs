import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

// Keep source artwork intact; browsers receive derivatives sized for the actual UI.
const assets = [
  { source: 'public/brand/full.png', width: 480 },
  { source: 'public/brand/wordmark.png', width: 360 },
  { source: 'public/brand/symbol.png', width: 120 },
  { source: 'public/atlas/images/paper.jpg', width: 768 },
  { source: 'public/atlas/images/shadows.jpg', width: 768 },
];

for (const { source, width } of assets) {
  const target = source.slice(0, -path.extname(source).length) + '.webp';
  const bytes = await sharp(source)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 75, effort: 6 })
    .toBuffer();
  // Avoid rewriting identical files on every dev startup/build.
  const previous = await fs.readFile(target).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
    return undefined;
  });
  if (!previous?.equals(bytes)) await fs.writeFile(target, bytes);
}
console.log(`Prepared ${assets.length} display assets`);
