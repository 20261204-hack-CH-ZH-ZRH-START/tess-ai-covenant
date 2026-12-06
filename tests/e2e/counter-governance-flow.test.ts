import assert from 'node:assert/strict';
import test from 'node:test';
import { createGatewayServer } from '../../apps/gateway/src/gateway.ts';

test('E2E pharmacy counter consultation -> booklet approval -> Clear-Site-Data RAM wipe', async () => {
  const runtime = createGatewayServer({ OPENCLAW_HOST: '127.0.0.1', TESS_AI_COVENANT_PORT: '0' }, { silentLogs: true });
  await new Promise<void>((resolve) => runtime.server.listen(0, '127.0.0.1', () => resolve()));
  const addr = runtime.server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  const baseUrl = `http://127.0.0.1:${port}`;
  const sessionId = 'e2e-counter-session-b3';

  try {
    const chatRes = await fetch(`${baseUrl}/v1/gateway/chat`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        traceparent: '00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01',
      },
      body: JSON.stringify({
        sessionId,
        message: 'Evaluate dTpa booster interval for synthetic booklet B3 in Canton VD',
        canton: 'VD',
        locale: 'FR',
        bookletId: 'B3',
        redFlags: ['pregnancy'],
      }),
    });
    assert.equal(chatRes.status, 200);
    const chatPayload = (await chatRes.json()) as {
      reply: string;
      genUi: { threeAxisMatrix: { cantonalPharmacyPermission: string } };
    };
    assert.equal(chatPayload.genUi.threeAxisMatrix.cantonalPharmacyPermission, 'A doctor is needed for this case');
    assert.ok(chatPayload.reply.includes('A doctor is needed for this case'));

    const aprRes = await fetch(`${baseUrl}/v1/gateway/approvals/apr-002-booklet-b3-ambiguous-year`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        decision: 'approve',
        reviewer: 'Pharmacienne Responsable VD',
        rationale: 'Confirmed 2014 stamp date on physical yellow booklet B3.',
      }),
    });
    assert.equal(aprRes.status, 200);

    const wipeRes = await fetch(`${baseUrl}/v1/gateway/sessions/${sessionId}/wipe`, { method: 'POST' });
    assert.equal(wipeRes.status, 200);
    assert.ok((wipeRes.headers.get('clear-site-data') ?? '').includes('storage'));
  } finally {
    await runtime.close();
  }
});
