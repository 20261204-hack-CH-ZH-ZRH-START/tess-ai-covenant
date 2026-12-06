import assert from 'node:assert/strict';
import { createGatewayServer } from '../apps/gateway/src/gateway.ts';

const runtime = createGatewayServer({ TESS_AI_COVENANT_PORT: '0', OPENCLAW_HOST: '127.0.0.1' }, { silentLogs: true });
await new Promise<void>((resolve) => runtime.server.listen(0, '127.0.0.1', () => resolve()));
const addr = runtime.server.address();
const port = typeof addr === 'object' && addr ? addr.port : 0;
const baseUrl = `http://127.0.0.1:${port}`;

try {
  const healthRes = await fetch(`${baseUrl}/healthz`);
  assert.equal(healthRes.status, 200);
  const govRes = await fetch(`${baseUrl}/v1/gateway/governance`);
  assert.equal(govRes.status, 200);
  const chatRes = await fetch(`${baseUrl}/v1/gateway/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ message: 'dTpa booster interval in ZH', canton: 'ZH', locale: 'DE' }),
  });
  assert.equal(chatRes.status, 200);
  process.stdout.write(JSON.stringify({ smokeGateway: 'ok', port }) + '\n');
} finally {
  await runtime.close();
}
