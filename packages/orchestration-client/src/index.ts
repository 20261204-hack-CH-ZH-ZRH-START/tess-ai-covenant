export interface TeamRoster {
  readonly id: 'engineering' | 'architecture' | 'security' | 'research';
  readonly leadAgent: string;
  readonly memberAgents: readonly string[];
  readonly maxParallelism: number;
  readonly slaBudgetMs: number;
}

export const TESS_TEAMS: readonly TeamRoster[] = [
  {
    id: 'engineering',
    leadAgent: 'manager',
    memberAgents: ['coder', 'reviewer', 'tester', 'debugger', 'ops'],
    maxParallelism: 4,
    slaBudgetMs: 15000,
  },
  {
    id: 'architecture',
    leadAgent: 'architect',
    memberAgents: ['main', 'verifier', 'skill-smith', 'outcome-tracker'],
    maxParallelism: 3,
    slaBudgetMs: 12000,
  },
  {
    id: 'security',
    leadAgent: 'security',
    memberAgents: ['guardrails', 'verifier', 'ops'],
    maxParallelism: 3,
    slaBudgetMs: 5000,
  },
  {
    id: 'research',
    leadAgent: 'researcher',
    memberAgents: ['memory-curator', 'dreamer', 'docs'],
    maxParallelism: 3,
    slaBudgetMs: 20000,
  },
];

export function getTeamOrchestrationSnapshot(): {
  readonly teams: readonly TeamRoster[];
  readonly parallelBudget: number;
} {
  return {
    teams: TESS_TEAMS,
    parallelBudget: 4,
  };
}
