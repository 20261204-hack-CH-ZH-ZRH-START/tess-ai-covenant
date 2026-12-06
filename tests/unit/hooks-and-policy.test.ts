import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getActiveEphemeralSessionCount,
  runPostToolUseHook,
  runPreToolUseHook,
  runSessionEndHook,
  sweepExpiredRamSessions,
  touchEphemeralSession,
} from '../../hooks/index.ts';
import { evaluateDeterministicFallbackVerdict } from '../../packages/openclaw-bridge/src/index.ts';

test('runPreToolUseHook enforces Forbid-Wins capability policy', () => {
  const denied = runPreToolUseHook({ agentId: 'main', toolName: 'fs.write_patient_record_disk' });
  assert.equal(denied.effect, 'deny');

  const ask = runPreToolUseHook({ agentId: 'researcher', toolName: 'rule_pack.promote' });
  assert.equal(ask.effect, 'ask');

  const allowed = runPreToolUseHook({ agentId: 'main', toolName: 'rust_core.evaluate_three_axis' });
  assert.equal(allowed.effect, 'allow');
});

test('runPostToolUseHook verifies 3-axis citations and Canton BE dual-citation override', () => {
  const verdict = evaluateDeterministicFallbackVerdict({
    message: 'FSME booster in Bern',
    canton: 'BE',
    evalDate: '2026-12-05',
    klvDate: '2027-01-01',
    redFlags: [],
  });
  assert.equal(verdict.cantonalOverrideApplied, true);
  const audit = runPostToolUseHook({
    verdict,
    klvEffectiveDate: '2027-01-01',
    ramOnlySessions: true,
  });
  assert.equal(audit.allPassed, true);
});

test('ephemeral RAM session lifecycle touches, wipes, and sweeps without disk persistence', () => {
  touchEphemeralSession('session-ram-unit-1');
  assert.ok(getActiveEphemeralSessionCount() >= 1);
  const wiped = runSessionEndHook('session-ram-unit-1');
  assert.equal(wiped.wipedFromRam, true);
  assert.ok(wiped.clearSiteDataHeader.includes('storage'));
  const swept = sweepExpiredRamSessions(900);
  assert.ok(swept >= 0);
});
