import { enforcePreResponseGuardrails } from '../../packages/guardrails-client/src/index.ts';
import type { PreResponseGuardrailResult } from '../../packages/guardrails-client/src/index.ts';

export interface PreResponseContext {
  readonly candidateText: string;
  readonly redFlags: readonly string[];
  readonly allowHistoricalBookletEvidence?: boolean;
}

export function runPreResponseHook(ctx: PreResponseContext): PreResponseGuardrailResult {
  return enforcePreResponseGuardrails(ctx.candidateText, {
    redFlags: ctx.redFlags,
    allowHistoricalBookletEvidence: ctx.allowHistoricalBookletEvidence,
  });
}
