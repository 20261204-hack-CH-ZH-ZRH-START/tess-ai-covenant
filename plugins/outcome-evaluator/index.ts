import { loadOutcomeBoard } from '../../packages/outcome-client/src/index.ts';

export const outcomeEvaluatorPlugin = {
  id: 'outcome-evaluator',
  version: '1.0.0',
  category: 'quality',
  loadOutcomeBoard,
};
