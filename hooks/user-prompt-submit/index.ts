import { sanitizeUserPrompt } from '../../packages/guardrails-client/src/index.ts';
import type { PromptSanitizationResult } from '../../packages/guardrails-client/src/index.ts';

export interface UserPromptSubmitContext {
  readonly sessionId: string;
  readonly rawPrompt: string;
  readonly canton: string;
  readonly locale: string;
}

export function runUserPromptSubmitHook(ctx: UserPromptSubmitContext): PromptSanitizationResult {
  return sanitizeUserPrompt(ctx.rawPrompt);
}
