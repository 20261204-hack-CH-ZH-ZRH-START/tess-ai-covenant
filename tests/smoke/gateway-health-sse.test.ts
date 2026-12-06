import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createGatewayServer } from '../../apps/gateway/src/gateway.ts';

test('GET /v1/gateway/events streams SSE connected frame and upgrades RFC 6455 WebSocket', async () => {
  const runtime = createGatewayServer({ OPENCLAW_HOST: '127.0.0.1', TESS_AI_COVENANT_PORT: '0' }, { silentLogs: true });
  await new Promise<void>((resolve) => runtime.server.listen(0, '127.0.0.1', () => resolve()));
  const addr = runtime.server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;

  try {
    const sseFirstChunk = await new Promise<string>((resolve, reject) => {
      const req = http.get(`http://127.0.0.1:${port}/v1/gateway/events`, (res) => {
        assert.equal(res.statusCode, 200);
        assert.match(res.headers['content-type'] ?? '', /text\/event-stream/);
        res.once('data', (chunk: Buffer) => {
          const text = chunk.toString('utf8');
          req.destroy();
          resolve(text);
        });
      });
      req.on('error', reject);
    });
    assert.ok(sseFirstChunk.includes('event: connected'));

    const wsUpgraded = await new Promise<boolean>((resolve, reject) => {
      const req = http.request({
        host: '127.0.0.1',
        port,
        path: '/v1/gateway/events',
        headers: {
          Connection: 'Upgrade',
          Upgrade: 'websocket',
          'Sec-WebSocket-Key': 'dGhlIHNhbXBsZSBub25jZQ==',
          'Sec-WebSocket-Version': '13',
        },
      });
      req.on('upgrade', (res, socket) => {
        assert.equal(res.statusCode, 101);
        assert.equal(res.headers['sec-websocket-accept'], 's3pPLMBiTxaQ9kYGzzhZRbK+xOo=');
        socket.destroy();
        resolve(true);
      });
      req.on('error', reject);
      req.end();
    });
    assert.equal(wsUpgraded, true);
  } finally {
    await runtime.close();
  }
});
