import fs from 'node:fs';
import path from 'node:path';
import { printCliResult } from '../utils/output.ts';
import { resolveRepoRoot } from '../utils/paths.ts';

export function runSandboxLogsCommand(): void {
  const auditPath = path.join(resolveRepoRoot(), 'telemetry', 'audits', 'nemoclaw-policy-audit.json');
  const audit = JSON.parse(fs.readFileSync(auditPath, 'utf8')) as Record<string, unknown>;
  printCliResult('sandbox-logs', { recentAudit: audit, patientSessionLogsRetained: 0 });
}
