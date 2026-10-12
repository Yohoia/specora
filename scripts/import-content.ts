import fs from 'node:fs';
import path from 'node:path';
import { validateBundle, CONTENT_ROOT, listMetadata, safeFile } from '../src/lib/content';
import { systemSchema } from '../src/lib/content-schema';
const [source, ...flags] = process.argv.slice(2);
if (!source)
  throw new Error('Usage: pnpm content:import /path/to/bundle --category=效率工具 [--publish]');
const directory = path.resolve(source);
const bundle = validateBundle(directory);
const base = path.join(CONTENT_ROOT, bundle.system.slug);
const versions = path.join(base, 'versions');
const target = path.join(versions, bundle.extraction.run_id);
if (fs.existsSync(target))
  throw new Error('Version already exists. Create a new run ID; versions cannot be overwritten.');
const published = flags.includes('--publish');
const category = flags.find((f) => f.startsWith('--category='))?.slice(11);
const existing = fs.existsSync(path.join(base, 'system.json'))
  ? listMetadata().find((s) => s.slug === bundle.system.slug)
  : undefined;
if (!existing && !category) throw new Error('New systems require --category=...');
if (
  existing &&
  Object.keys(bundle.system).some(
    (k) => bundle.system[k as keyof typeof bundle.system] !== existing[k as keyof typeof existing],
  )
)
  throw new Error('Imported system identity differs from existing metadata');
const metadata = published
  ? systemSchema.parse({
      ...bundle.system,
      ...existing,
      category: existing?.category ?? category,
      current_version: bundle.extraction.run_id,
      published_versions: [...(existing?.published_versions ?? []), bundle.extraction.run_id],
    })
  : null;
fs.mkdirSync(versions, { recursive: true });
const stage = fs.mkdtempSync(path.join(versions, '.import-'));
try {
  // Import listed files only, then validate the copied bytes before committing the new directory.
  for (const f of bundle.files) {
    fs.mkdirSync(path.dirname(path.join(stage, f.path)), { recursive: true });
    fs.copyFileSync(safeFile(directory, f.path), path.join(stage, f.path));
  }
  fs.writeFileSync(path.join(stage, 'manifest.json'), JSON.stringify(bundle, null, 2) + '\n');
  validateBundle(stage);
  fs.renameSync(stage, target);
  if (metadata) {
    const next = path.join(base, '.system-next.json');
    fs.writeFileSync(next, JSON.stringify(metadata, null, 2) + '\n');
    fs.renameSync(next, path.join(base, 'system.json'));
  }
} finally {
  fs.rmSync(stage, { recursive: true, force: true });
}
console.log(
  published
    ? 'Imported and published locally. Rebuild and deploy to update the online website.'
    : 'Imported as draft. Add the run ID to system.json when ready to publish.',
);
