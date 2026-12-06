import { loadDreamingSnapshot } from '../../packages/dreaming-client/src/index.ts';

export const dreamingEnginePlugin = {
  id: 'dreaming-engine',
  version: '1.0.0',
  category: 'refinement',
  loadDreamingSnapshot,
};
