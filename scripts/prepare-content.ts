import fs from 'node:fs';
import path from 'node:path';
import { zipSync } from 'fflate';
import {
  listMetadata,
  listSystems,
  getVersion,
  safeFile,
  publicManifest,
} from '../src/lib/content';
export function prepareContent(check = false) {
  const versions = listMetadata().flatMap((s) =>
    s.published_versions.map((id) => getVersion(s.slug, id)),
  );
  const index = listSystems(); // All source validation completes before touching generated files.
  if (check) {
    console.log(`Validated ${index.length} systems / ${versions.length} published versions`);
    return;
  }
  const stage = fs.mkdtempSync(path.join(process.cwd(), 'public/.downloads-'));
  try {
    for (const v of versions) {
      const target = path.join(stage, v.system.slug, v.id);
      fs.mkdirSync(target, { recursive: true });
      const zip: Record<string, Uint8Array> = Object.create(null);
      for (const f of v.artifacts) {
        const bytes = fs.readFileSync(safeFile(v.directory, f.path));
        fs.mkdirSync(path.dirname(path.join(target, f.path)), { recursive: true });
        fs.writeFileSync(path.join(target, f.path), bytes);
        zip[f.path] = bytes;
      }
      const manifest = Buffer.from(JSON.stringify(publicManifest(v.manifest), null, 2) + '\n');
      fs.writeFileSync(path.join(target, 'manifest.json'), manifest);
      zip['manifest.json'] = manifest;
      fs.writeFileSync(path.join(target, 'bundle.zip'), zipSync(zip));
    }
    fs.rmSync('public/downloads', { recursive: true, force: true });
    fs.renameSync(stage, 'public/downloads');
    // Remove the obsolete standalone index left by earlier local builds.
    // Discovery uses the same published summaries passed by the root layout.
    fs.rmSync('public/search-index.json', { force: true });
    console.log(`Prepared ${index.length} systems / ${versions.length} published versions`);
  } finally {
    fs.rmSync(stage, { recursive: true, force: true });
  }
}
prepareContent(process.argv.includes('--check'));
