import { loadDreamingSnapshot } from '../../../../packages/dreaming-client/src/index.ts';

export function runDreamingConsolidationJob(repoRoot: string): { readonly proposalsReviewed: number } {
  const snapshot = loadDreamingSnapshot(repoRoot);
  return { proposalsReviewed: snapshot.proposals.length };
}
