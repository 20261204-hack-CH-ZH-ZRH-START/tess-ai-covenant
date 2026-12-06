import { loadCovenantConfig } from '../../../../packages/config/src/index.ts';
import { discoverPlugins, discoverWorkspaceAgents } from '../../../../packages/openclaw-bridge/src/index.ts';
import { listPermissionFiles } from '../../../../packages/policy-client/src/index.ts';
import { printCliResult } from '../utils/output.ts';

export function runDoctorCommand(): void {
  const config = loadCovenantConfig();
  const agents = discoverWorkspaceAgents(config.repoRoot);
  const plugins = discoverPlugins(config.repoRoot);
  const permissions = listPermissionFiles(config.repoRoot);
  printCliResult('doctor', {
    nodeVersion: process.version,
    agentsDiscovered: agents.length,
    pluginsDiscovered: plugins.length,
    permissionFiles: permissions.length,
    ramOnlySessions: config.ramOnlySessions,
    defaultDenyEgress: config.defaultDenyEgress,
  });
}
