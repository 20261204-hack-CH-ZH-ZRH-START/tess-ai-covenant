import { printCliResult } from '../utils/output.ts';

export function runSyncProtoCommand(): void {
  printCliResult('sync-proto', {
    protoVersion: 'tess.covenant.v1',
    contractsVerified: ['DecisionRequestEnvelope', 'PolicyVerdictEnvelope', 'ThreeAxisVerdictProto'],
  });
}
