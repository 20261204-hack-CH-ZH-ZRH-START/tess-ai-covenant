import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import { runCli } from '../../apps/cli/src/index.ts';
import { GovernanceJobQueue } from '../../apps/worker/src/queues/governance-queue.ts';
import { runSchedulerTick } from '../../apps/worker/src/schedulers/cron-scheduler.ts';
import { discoverPlugins, discoverWorkspaceAgents } from '../../packages/openclaw-bridge/src/index.ts';
import { loadSandboxPolicySummary } from '../../packages/sandbox-client/src/index.ts';

const REPO_ROOT = path.resolve(import.meta.dirname, '../..');

test('workspace discovery finds all 17 OpenClaw agents and 17 governance plugins', () => {
  const agents = discoverWorkspaceAgents(REPO_ROOT);
  const plugins = discoverPlugins(REPO_ROOT);
  assert.equal(agents.length, 17);
  assert.equal(plugins.length, 17);
});

test('NemoClaw / OpenShell sandbox summary enforces non-root UID 65534 and default-deny egress', () => {
  const summary = loadSandboxPolicySummary({
    repoRoot: REPO_ROOT,
    preset: 'swiss-pharmacy-airgap',
    defaultDenyEgress: true,
    ramOnlySessions: true,
    aiCoreUrl: 'http://127.0.0.1:8081',
    systemOneModel: 'kev-4b',
    systemTwoModel: 'apertus-8b',
  });
  assert.equal(summary.nonRootUid, 65534);
  assert.equal(summary.defaultDenyEgress, true);
  assert.equal(summary.ramOnlyPatientSessions, true);
});

test('worker scheduler tick and CLI dry-run commands execute cleanly', async () => {
  const queue = new GovernanceJobQueue();
  const tick = runSchedulerTick({
    queue,
    repoRoot: REPO_ROOT,
    rulePackVersion: '2026-12-02',
    sessionTtlSeconds: 900,
  });
  assert.equal(tick.drainedTasks, 2);
  assert.equal(tick.rulePackValid, true);
  await runCli(['dev', '--dry-run']);
});
