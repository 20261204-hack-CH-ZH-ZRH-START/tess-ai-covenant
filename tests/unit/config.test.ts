import assert from 'node:assert/strict';
import test from 'node:test';
import { getGatewayConfig } from '../../apps/gateway/src/config.ts';
import { validateApprovalDecisionRequest, validateChatRequest } from '../../packages/schema-client/src/index.ts';

test('getGatewayConfig loads defaults with loopback 127.0.0.1 and port 8082', () => {
  const cfg = getGatewayConfig({
    OPENCLAW_HOST: '127.0.0.1',
    TESS_AI_COVENANT_PORT: '8082',
    TESS_RULE_PACK_VERSION: '2026-12-02',
  });
  assert.equal(cfg.openclawHost, '127.0.0.1');
  assert.equal(cfg.covenantPort, 8082);
  assert.equal(cfg.rulePackVersion, '2026-12-02');
  assert.equal(cfg.defaultDenyEgress, true);
  assert.equal(cfg.ramOnlySessions, true);
});

test('validateChatRequest accepts valid Swiss canton and rejects unknown fields', () => {
  const valid = validateChatRequest({ message: 'dTpa interval check', canton: 'zh', locale: 'de' }, 'ZH');
  assert.equal(valid.ok, true);
  assert.equal(valid.data?.canton, 'ZH');
  assert.equal(valid.data?.locale, 'DE');

  const unknownField = validateChatRequest({ message: 'hi', unexpectedAdminFlag: true }, 'ZH');
  assert.equal(unknownField.ok, false);
  assert.ok(unknownField.errors.some((e) => e.includes('unexpectedAdminFlag')));

  const badCanton = validateChatRequest({ message: 'hi', canton: 'XX' }, 'ZH');
  assert.equal(badCanton.ok, false);
});

test('validateApprovalDecisionRequest enforces reviewer and rationale bounds', () => {
  const ok = validateApprovalDecisionRequest({
    decision: 'approve',
    reviewer: 'Pharmacist ZH',
    rationale: 'Verified against BAG EKIF D01 table.',
  });
  assert.equal(ok.ok, true);

  const shortRationale = validateApprovalDecisionRequest({
    decision: 'reject',
    reviewer: 'AB',
    rationale: 'no',
  });
  assert.equal(shortRationale.ok, false);
});
