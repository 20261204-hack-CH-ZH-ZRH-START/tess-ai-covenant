import { loadCovenantConfig } from '../packages/config/src/index.ts';
import { loadSandboxPolicySummary } from '../packages/sandbox-client/src/index.ts';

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
if (summary.nonRootUid !== 65534 || !summary.defaultDenyEgress || !summary.ramOnlyPatientSessions) {
  throw new Error('NemoClaw / NVIDIA OpenShell sandbox policy invariant failed');
}
if (summary.policyFilesLoaded.length < 5) {
  throw new Error(`Expected >= 5 openclaw/sandbox YAML files, found ${summary.policyFilesLoaded.length}`);
}
process.stdout.write(JSON.stringify({ validateSandboxPolicy: 'ok', files: summary.policyFilesLoaded }) + '\n');
