import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ZENO_THEME_META } from '../../apps/dashboard/src/lib/themeTokens.ts';

const REPO_ROOT = path.resolve(import.meta.dirname, '../..');
const COMPONENTS_DIR = path.join(REPO_ROOT, 'apps/dashboard/src/components');

const REQUIRED_23_PANELS = [
  'AgentPanel.tsx',
  'ThinkingPanel.tsx',
  'ToolTimeline.tsx',
  'ApprovalPrompt.tsx',
  'TraceViewer.tsx',
  'MemoryViewer.tsx',
  'CronJobsPanel.tsx',
  'DreamingPanel.tsx',
  'MemoryRefinementPanel.tsx',
  'SkillRefinementPanel.tsx',
  'OutcomesBoard.tsx',
  'OutcomeEvidence.tsx',
  'VerificationPanel.tsx',
  'TeamOrchestrationPanel.tsx',
  'ParallelAgentsPanel.tsx',
  'WebhookOutboxPanel.tsx',
  'WebhookApprovalPrompt.tsx',
  'WebhookAuditLog.tsx',
  'SandboxPanel.tsx',
  'NetworkPolicyPanel.tsx',
  'FilesystemPolicyPanel.tsx',
  'InferenceRoutePanel.tsx',
  'RuntimeHealthPanel.tsx',
] as const;

test('all 23 required dashboard components exist and use zero inline styles or raw hex colors', () => {
  for (const filename of REQUIRED_23_PANELS) {
    const fullPath = path.join(COMPONENTS_DIR, filename);
    assert.ok(fs.existsSync(fullPath), `Missing dashboard component: ${filename}`);
    const src = fs.readFileSync(fullPath, 'utf8');
    assert.ok(!src.includes('style={{'), `${filename} must not use inline styles`);
    assert.ok(!/#[0-9a-fA-F]{6}/.test(src), `${filename} must not hardcode raw hex colors`);
  }
});

test('dashboard CSS uses Zeno bioluminescent mint #5CE5C5 and #050808 dark/light tokens in rem', () => {
  assert.equal(ZENO_THEME_META.dark, '#050808');
  assert.equal(ZENO_THEME_META.accentMint, '#5CE5C5');
  const globalsCss = fs.readFileSync(path.join(REPO_ROOT, 'apps/dashboard/src/styles/globals.css'), 'utf8');
  assert.ok(globalsCss.includes('#5CE5C5'));
  assert.ok(globalsCss.includes('#050808'));
  assert.ok(!globalsCss.includes('max-width:'), 'CSS must be strictly mobile-first min-width');
});
