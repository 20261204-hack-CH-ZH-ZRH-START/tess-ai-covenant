import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CLI_DIR = path.dirname(fileURLToPath(import.meta.url));

export function resolveRepoRoot(): string {
  return path.resolve(CLI_DIR, '..', '..', '..', '..');
}
