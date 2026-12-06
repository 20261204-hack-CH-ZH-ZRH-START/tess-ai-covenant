import { loadSandboxPolicySummary } from '../../packages/sandbox-client/src/index.ts';

export const nemoclawSandboxPlugin = {
  id: 'nemoclaw-sandbox',
  version: '1.0.0',
  category: 'sandbox',
  loadSandboxPolicySummary,
};
