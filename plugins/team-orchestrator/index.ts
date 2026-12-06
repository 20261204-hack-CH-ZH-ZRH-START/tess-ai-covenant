import { getTeamOrchestrationSnapshot } from '../../packages/orchestration-client/src/index.ts';

export const teamOrchestratorPlugin = {
  id: 'team-orchestrator',
  version: '1.0.0',
  category: 'orchestration',
  getSnapshot: getTeamOrchestrationSnapshot,
};
