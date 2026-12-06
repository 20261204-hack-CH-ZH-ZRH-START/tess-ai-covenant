import fs from 'node:fs';
import path from 'node:path';

export function runRulePackIntegrityJob(repoRoot: string, expectedPackVersion: string): {
  readonly valid: boolean;
  readonly packVersion: string;
} {
  const evidencePath = path.join(repoRoot, 'workspace', 'outcomes', 'evidence', 'ev-001-canton-208-matrix-audit.json');
  if (!fs.existsSync(evidencePath)) {
    return { valid: false, packVersion: expectedPackVersion };
  }
  const parsed = JSON.parse(fs.readFileSync(evidencePath, 'utf8')) as { packVersion?: string; totalRows?: number };
  return {
    valid: parsed.packVersion === expectedPackVersion && parsed.totalRows === 208,
    packVersion: expectedPackVersion,
  };
}
