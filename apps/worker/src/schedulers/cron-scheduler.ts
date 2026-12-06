import { runDreamingConsolidationJob } from '../jobs/dreaming-consolidation.ts';
import { runRulePackIntegrityJob } from '../jobs/rule-pack-integrity.ts';
import { runSessionRamSweepJob } from '../jobs/session-ram-sweep.ts';
import { GovernanceJobQueue } from '../queues/governance-queue.ts';

export interface SchedulerTickSummary {
  readonly drainedTasks: number;
  readonly rulePackValid: boolean;
  readonly sweptSessions: number;
  readonly proposalsReviewed: number;
}

export function runSchedulerTick(params: {
  readonly queue: GovernanceJobQueue;
  readonly repoRoot: string;
  readonly rulePackVersion: string;
  readonly sessionTtlSeconds: number;
}): SchedulerTickSummary {
  params.queue.enqueue('session-ram-sweep');
  params.queue.enqueue('rule-pack-integrity');
  const drained = params.queue.drain();
  const integrity = runRulePackIntegrityJob(params.repoRoot, params.rulePackVersion);
  const sweep = runSessionRamSweepJob(params.sessionTtlSeconds);
  const dream = runDreamingConsolidationJob(params.repoRoot);

  return {
    drainedTasks: drained.length,
    rulePackValid: integrity.valid,
    sweptSessions: sweep.sweptCount,
    proposalsReviewed: dream.proposalsReviewed,
  };
}
