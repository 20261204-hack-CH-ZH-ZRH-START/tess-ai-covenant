import assert from 'node:assert/strict';
import test from 'node:test';
import { createGatewayServer } from '../../apps/gateway/src/gateway.ts';

test('POST /v1/gateway/approvals/:id handles 200 decision, 409 conflict, and 404 missing', async () => {
  const runtime = createGatewayServer({ OPENCLAW_HOST: '127.0.0.1', TESS_AI_COVENANT_PORT: '0' }, { silentLogs: true });
  await new Promise<void>((resolve) => runtime.server.listen(0, '127.0.0.1', () => resolve()));
  const addr = runtime.server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const approveRes = await fetch(`${baseUrl}/v1/gateway/approvals/apr-001-klv-2027-pack-sync`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        decision: 'approve',
        reviewer: 'Lead Pharmacist ZH',
        rationale: 'Verified KLV Art. 12a 2027-01-01 wording against official BAG bulletin.',
      }),
    });
    assert.equal(approveRes.status, 200);
    const body = (await approveRes.json()) as { status: string; record: { status: string } };
    assert.equal(body.record.status, 'approved');

    const conflictRes = await fetch(`${baseUrl}/v1/gateway/approvals/apr-001-klv-2027-pack-sync`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        decision: 'reject',
        reviewer: 'Lead Pharmacist ZH',
        rationale: 'Duplicate submission check.',
      }),
    });
    assert.equal(conflictRes.status, 409);

    const missingRes = await fetch(`${baseUrl}/v1/gateway/approvals/apr-does-not-exist`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        decision: 'approve',
        reviewer: 'Lead Pharmacist ZH',
        rationale: 'Checking missing approval id.',
      }),
    });
    assert.equal(missingRes.status, 404);
  } finally {
    await runtime.close();
  }
});
