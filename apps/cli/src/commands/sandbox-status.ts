import { loadCovenantConfig } from '../../../../packages/config/src/index.ts';
import { loadSandboxPolicySummary } from '../../../../packages/sandbox-client/src/index.ts';
import { printCliResult } from '../utils/output.ts';

export function runSandboxStatusCommand(): void {
  const config = loadCovenantConfig();
  const summary = loadSandboxPolicySummary({
    repoRoot: config.repoRoot,
    preset: config.nemoclawPolicyPreset,
    defaultDenyEgress: config.defaultDenyEgress,
    ramOnlySessions: config.ramOnlySessions,
    aiCoreUrl: config.aiCoreUrl,
    systemOneModel: config.systemOneModel,
    systemTwoModel: config.systemTwoModel,
  });
  printCliResult('sandbox-status', { sandbox: summary });
}
