import fs from 'node:fs';
import path from 'node:path';
import { validateBundle, CONTENT_ROOT, getSystemContent, safeFile } from '../src/lib/content/node';
import { systemSchema } from '../src/lib/content/schema';

const [source, ...flags] = process.argv.slice(2);
if (!source || flags.some((flag) => flag !== '--replace'))
  throw new Error('Usage: pnpm content:import /path/to/system [--replace]');
const directory = path.resolve(source);
const bundle = validateBundle(directory);
const metadata = systemSchema.parse(
  JSON.parse(fs.readFileSync(safeFile(directory, 'system.json'), 'utf8')),
);
const target = path.join(CONTENT_ROOT, metadata.slug);
const exists = fs.existsSync(target);
if (exists && !flags.includes('--replace'))
  throw new Error('System already exists. Use --replace to update its files.');

fs.mkdirSync(CONTENT_ROOT, { recursive: true });
// Stage outside systems/ so the content scanner never sees an incomplete import.
const stage = fs.mkdtempSync(path.join(path.dirname(CONTENT_ROOT), '.import-'));
const stagedSystem = path.join(stage, metadata.slug);
const backup = path.join(stage, 'previous');
let committed = false;
try {
  fs.mkdirSync(stagedSystem);
  for (const file of bundle.files) {
    fs.mkdirSync(path.dirname(path.join(stagedSystem, file.path)), { recursive: true });
    fs.copyFileSync(safeFile(directory, file.path), path.join(stagedSystem, file.path));
  }
  fs.writeFileSync(
    path.join(stagedSystem, 'system.json'),
    JSON.stringify(metadata, null, 2) + '\n',
  );
  fs.writeFileSync(
    path.join(stagedSystem, 'manifest.json'),
    JSON.stringify(bundle, null, 2) + '\n',
  );
  getSystemContent(metadata.slug, stage);
  if (exists) fs.renameSync(target, backup);
  try {
    fs.renameSync(stagedSystem, target);
    committed = true;
  } catch (error) {
    if (exists) fs.renameSync(backup, target);
    throw error;
  }
} finally {
  // Preserve the backup if restoring the previous directory also failed.
  if (committed || !fs.existsSync(backup)) fs.rmSync(stage, { recursive: true, force: true });
}
console.log('Imported locally. Rebuild and deploy to update the online website.');
