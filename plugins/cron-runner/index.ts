export const cronRunnerPlugin = {
  id: 'cron-runner',
  version: '1.0.0',
  category: 'operations',
  schedules: ['daily-brief', 'repo-health-check', 'dependency-watch'] as const,
};
