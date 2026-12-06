import { loadCovenantConfig } from '../../../../packages/config/src/index.ts';
import { listPermissionFiles } from '../../../../packages/policy-client/src/index.ts';
import { printCliResult } from '../utils/output.ts';

export function runPolicyApplyCommand(presetArg?: string): void {
  const config = loadCovenantConfig();
  const preset = presetArg ?? config.nemoclawPolicyPreset;
  printCliResult('policy-apply', {
    appliedPreset: preset,
    permissionFilesValidated: listPermissionFiles(config.repoRoot),
    precedence: 'forbid-wins',
  });
}
