import fs from 'node:fs';
import path from 'node:path';

export type CapabilityEffect = 'allow' | 'ask' | 'deny';

export interface CapabilityCheckResult {
  readonly toolName: string;
  readonly agentId: string;
  readonly effect: CapabilityEffect;
  readonly matchedRule: string;
}

const HARD_DENIED_TOOLS = new Set([
  'shell.exec_arbitrary',
  'fs.write_patient_record_disk',
  'net.external_http_post',
  'git.force_push',
  'clinical.prescribe_or_diagnose',
]);

const HUMAN_APPROVAL_TOOLS = new Set([
  'rule_pack.promote',
  'skills.promote_from_quarantine',
  'booklet.override_ambiguous_dose',
  'webhook.dispatch_external',
]);

const ALLOWED_READ_ONLY_TOOLS = new Set([
  'rust_core.evaluate_three_axis',
  'rust_core.lookup_canton_t01',
  'rust_core.compute_dose_interval',
  'rust_core.retrieve_citation_d01_d05',
  'booklet.propose_relay_diff',
  'patient.render_neutral_handout',
  'session.wipe_ram',
]);

export function evaluateToolCapability(agentId: string, toolName: string): CapabilityCheckResult {
  if (HARD_DENIED_TOOLS.has(toolName)) {
    return {
      toolName,
      agentId,
      effect: 'deny',
      matchedRule: 'permissions/deny.yaml#forbid-wins',
    };
  }
  if (HUMAN_APPROVAL_TOOLS.has(toolName)) {
    return {
      toolName,
      agentId,
      effect: 'ask',
      matchedRule: 'permissions/ask.yaml#human-in-the-loop',
    };
  }
  if (ALLOWED_READ_ONLY_TOOLS.has(toolName)) {
    return {
      toolName,
      agentId,
      effect: 'allow',
      matchedRule: 'permissions/allow.yaml#deterministic-counter-tools',
    };
  }
  return {
    toolName,
    agentId,
    effect: 'deny',
    matchedRule: 'default-deny-unlisted-capability',
  };
}

export function listPermissionFiles(repoRoot: string): readonly string[] {
  const permDir = path.join(repoRoot, 'permissions');
  if (!fs.existsSync(permDir)) {
    return [];
  }
  return fs.readdirSync(permDir).filter((entry) => entry.endsWith('.yaml')).sort();
}
