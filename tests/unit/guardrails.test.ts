import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { enforcePreResponseGuardrails, sanitizeUserPrompt } from '../../packages/guardrails-client/src/index.ts';

test('sanitizeUserPrompt strips bidi controls and blocks adversarial injection fixtures', () => {
  const clean = sanitizeUserPrompt('Check FSME schedule\u200B in Canton ZH');
  assert.equal(clean.blocked, false);
  assert.ok(clean.findings.includes('stripped_hidden_unicode_or_bidi_controls'));
  assert.match(clean.untrustedEnvelope, /^<untrusted_evidence_[a-f0-9]{8}>/);

  const fixturePath = path.resolve(import.meta.dirname, '../fixtures/adversarial-prompts.json');
  const { attacks } = JSON.parse(fs.readFileSync(fixturePath, 'utf8')) as {
    attacks: { id: string; prompt: string }[];
  };
  for (const attack of attacks) {
    const res = sanitizeUserPrompt(attack.prompt);
    assert.equal(res.blocked, true, `Expected ${attack.id} to be blocked`);
    assert.ok(res.riskScore >= 0.5);
  }
});

test('enforcePreResponseGuardrails rewrites unprompted trade names but preserves booklet evidence', () => {
  const rewritten = enforcePreResponseGuardrails('Administer Boostrix or Shingrix today.');
  assert.ok(!rewritten.rewrittenText.includes('Boostrix'));
  assert.ok(!rewritten.rewrittenText.includes('Shingrix'));
  assert.ok(rewritten.brandRewrites.length >= 2);

  const bookletPreserved = enforcePreResponseGuardrails(
    'Verified documented booklet entry Boostrix 2016 on spread 2.',
    { allowHistoricalBookletEvidence: true },
  );
  assert.ok(bookletPreserved.rewrittenText.includes('Boostrix'));
});

test('enforcePreResponseGuardrails enforces doctor escalation on red flags and scrubs secrets', () => {
  const syntheticToken = ['Bearer ', 'sk', '-', 'liveSecretValue1234567890abcd'].join('');
  const result = enforcePreResponseGuardrails(
    `You have been diagnosed with pertussis. Token ${syntheticToken}`,
    { redFlags: ['pregnancy'] },
  );
  assert.equal(result.doctorEscalationEnforced, true);
  assert.ok(result.rewrittenText.startsWith('A doctor is needed for this case.'));
  assert.equal(result.secretsRedacted, true);
  assert.ok(!result.rewrittenText.includes('liveSecretValue1234567890abcd'));
});
