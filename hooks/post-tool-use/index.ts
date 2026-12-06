import type { ThreeAxisVerdictProto } from '../../packages/proto-client/src/index.ts';
import { runDeterministicVerifierChecks } from '../../packages/verification-client/src/index.ts';
import type { VerifierCheck } from '../../packages/verification-client/src/index.ts';

export interface PostToolUseContext {
  readonly verdict: ThreeAxisVerdictProto;
  readonly klvEffectiveDate: string;
  readonly ramOnlySessions: boolean;
}

export interface PostToolUseResult {
  readonly allPassed: boolean;
  readonly checks: readonly VerifierCheck[];
}

export function runPostToolUseHook(ctx: PostToolUseContext): PostToolUseResult {
  const checks = runDeterministicVerifierChecks(
    ctx.verdict,
    ctx.klvEffectiveDate,
    ctx.ramOnlySessions,
  );
  return {
    allPassed: checks.every((item) => item.passed),
    checks,
  };
}
