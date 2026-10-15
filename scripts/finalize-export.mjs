import fs from 'node:fs';
import path from 'node:path';

// This reserved route only satisfies Next.js's nonempty static-param requirement.
// It is not content and must never be included in the published site.
fs.rmSync(path.resolve('out/systems/__empty__'), { recursive: true, force: true });
