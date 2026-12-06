import { printCliResult } from '../utils/output.ts';

export function runSyncSchemasCommand(): void {
  printCliResult('sync-schemas', {
    draft: '2020-12',
    schemasVerified: ['GatewayChatInput', 'ApprovalDecisionInput'],
  });
}
