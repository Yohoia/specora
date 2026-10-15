import { fileURLToPath } from 'node:url';

export const FIXTURE_CONTENT_ROOT = fileURLToPath(new URL('./systems', import.meta.url));
