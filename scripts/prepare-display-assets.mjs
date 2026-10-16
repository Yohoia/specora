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

async function writeIfChanged(target, bytes) {
  const previous = await fs.readFile(target).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
    return undefined;
  });
  if (!previous?.equals(bytes)) await fs.writeFile(target, bytes);
}

for (const { source, width } of assets) {
  const target = source.slice(0, -path.extname(source).length) + '.webp';
  const bytes = await sharp(source)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 75, effort: 6 })
    .toBuffer();
  // Avoid rewriting identical files on every dev startup/build.
  await writeIfChanged(target, bytes);
}

// Browser icon slots are fixed in size. Remove the source canvas's large
// transparent margins, then retain only a small inset at each native resolution.
const symbol = await sharp('public/brand/symbol.png').trim().png().toBuffer();
const sizes = [16, 32, 48, 64, 128, 256];
const frames = await Promise.all(
  sizes.map((size) => {
    const inset = Math.max(1, Math.round(size / 32));
    return sharp(symbol)
      .resize(size - inset * 2, size - inset * 2, {
        fit: 'contain',
        background: '#00000000',
      })
      .extend({ top: inset, bottom: inset, left: inset, right: inset, background: '#00000000' })
      .png()
      .toBuffer();
  }),
);
// ICO directories point to PNG frames; 0 denotes a 256px dimension.
const directory = Buffer.alloc(6 + sizes.length * 16);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(sizes.length, 4);
let offset = directory.length;
frames.forEach((frame, index) => {
  const entry = 6 + index * 16;
  directory[entry] = sizes[index] % 256;
  directory[entry + 1] = sizes[index] % 256;
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(frame.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += frame.length;
});
const favicon = Buffer.concat([directory, ...frames]);
await writeIfChanged('public/brand/favicon.ico', favicon);
await writeIfChanged('src/app/favicon.ico', favicon);
console.log(`Prepared ${assets.length} display assets and favicon`);
