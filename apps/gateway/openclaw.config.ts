import { LIFECYCLE_HOOK_IDS } from '../../hooks/index.ts';
import type { CovenantConfig } from '../../packages/config/src/index.ts';

export interface OpenClawGatewayManifest {
  readonly productName: string;
  readonly runtimeEngine: 'nvidia-openshell-nemoclaw';
  readonly policyPreset: string;
  readonly rulePackVersion: string;
  readonly klvEffectiveDate: string;
  readonly ramOnlySessions: boolean;
  readonly defaultDenyEgress: boolean;
  readonly lifecycleHooks: readonly string[];
  readonly routes: readonly string[];
}

export function buildOpenClawManifest(config: CovenantConfig): OpenClawGatewayManifest {
  return {
    productName: 'Tess — The Trusted Vaccine Navigator',
    runtimeEngine: 'nvidia-openshell-nemoclaw',
    policyPreset: config.nemoclawPolicyPreset,
    rulePackVersion: config.rulePackVersion,
    klvEffectiveDate: config.klvEffectiveDate,
    ramOnlySessions: config.ramOnlySessions,
    defaultDenyEgress: config.defaultDenyEgress,
    lifecycleHooks: LIFECYCLE_HOOK_IDS,
    routes: [
      'GET /healthz',
      'POST /v1/gateway/chat',
      'GET /v1/gateway/governance',
      'POST /v1/gateway/approvals/:id',
      'GET /v1/gateway/events',
      'POST /v1/gateway/sessions/:id/wipe',
    ],
  };
}
