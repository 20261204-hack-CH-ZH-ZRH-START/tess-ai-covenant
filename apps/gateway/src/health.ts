import { getActiveEphemeralSessionCount, LIFECYCLE_HOOK_IDS } from '../../../hooks/index.ts';
import { discoverPlugins, discoverWorkspaceAgents } from '../../../packages/openclaw-bridge/src/index.ts';
import { probeRustCoreHealth } from './bridge-to-rust.ts';
import type { CovenantConfig } from './config.ts';

export async function buildHealthSnapshot(config: CovenantConfig, startedAtMs: number): Promise<Record<string, unknown>> {
  const agents = discoverWorkspaceAgents(config.repoRoot);
  const plugins = discoverPlugins(config.repoRoot);
  const coreProbe = await probeRustCoreHealth(config);

  return {
    status: 'ok',
    service: 'tess-ai-covenant',
    product: 'Tess — The Trusted Vaccine Navigator',
    uptimeSeconds: Math.floor((Date.now() - startedAtMs) / 1000),
    rulePackVersion: config.rulePackVersion,
    defaultEvalDate: config.defaultEvalDate,
    klvEffectiveDate: config.klvEffectiveDate,
    sandbox: {
      runtime: 'nvidia-openshell-nemoclaw',
      preset: config.nemoclawPolicyPreset,
      defaultDenyEgress: config.defaultDenyEgress,
      ramOnlyPatientSessions: config.ramOnlySessions,
      activeEphemeralSessions: getActiveEphemeralSessionCount(),
    },
    counts: {
      agents: agents.length,
      plugins: plugins.length,
      lifecycleHooks: LIFECYCLE_HOOK_IDS.length,
    },
    upstreamCore: {
      configured: true,
      reachable: coreProbe.reachable,
      latencyMs: coreProbe.latencyMs,
      fallbackReady: true,
    },
  };
}
