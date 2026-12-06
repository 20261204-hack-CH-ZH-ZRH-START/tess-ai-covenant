import { runDeterministicVerifierChecks } from '../../packages/verification-client/src/index.ts';

export const verifierGatePlugin = {
  id: 'verifier-gate',
  version: '1.0.0',
  category: 'verification',
  verify: runDeterministicVerifierChecks,
};
