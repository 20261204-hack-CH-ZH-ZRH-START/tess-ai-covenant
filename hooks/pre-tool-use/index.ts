import { evaluateToolCapability } from '../../packages/policy-client/src/index.ts';
import type { CapabilityCheckResult } from '../../packages/policy-client/src/index.ts';

export interface PreToolUseContext {
  readonly agentId: string;
  readonly toolName: string;
}

export function runPreToolUseHook(ctx: PreToolUseContext): CapabilityCheckResult {
  return evaluateToolCapability(ctx.agentId, ctx.toolName);
}
