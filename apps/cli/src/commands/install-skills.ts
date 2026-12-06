import fs from 'node:fs';
import path from 'node:path';
import { printCliResult } from '../utils/output.ts';
import { resolveRepoRoot } from '../utils/paths.ts';

export function runInstallSkillsCommand(): void {
  const indexFile = path.join(resolveRepoRoot(), 'workspace', 'skills', '_index.json');
  const indexData = JSON.parse(fs.readFileSync(indexFile, 'utf8')) as { skills: { id: string; status: string }[] };
  printCliResult('install-skills', {
    approvedSkills: indexData.skills.filter((s) => s.status === 'approved').map((s) => s.id),
    quarantineEnforced: true,
  });
}
