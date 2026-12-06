import { loadCovenantConfig } from '../../../../packages/config/src/index.ts';
import { discoverWorkspaceAgents } from '../../../../packages/openclaw-bridge/src/index.ts';
import { printCliResult } from '../utils/output.ts';

export function runSyncWorkspaceCommand(): void {
  const config = loadCovenantConfig();
  const agents = discoverWorkspaceAgents(config.repoRoot);
  printCliResult('sync-workspace', {
    rulePackVersion: config.rulePackVersion,
    syncedAgents: agents.map((a) => a.id),
  });
}
