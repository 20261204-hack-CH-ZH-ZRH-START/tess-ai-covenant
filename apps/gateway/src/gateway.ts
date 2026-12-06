import http from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createLogger } from '../../../packages/logger/src/index.ts';
import type { Logger } from '../../../packages/logger/src/index.ts';
import { TelemetryBus } from '../../../packages/telemetry-client/src/index.ts';
import { WebhookOutbox } from '../../../packages/webhook-client/src/index.ts';
import { ApprovalStore } from './approvals.ts';
import { verifyGatewayAuth } from './auth.ts';
import { getGatewayConfig } from './config.ts';
import type { CovenantConfig } from './config.ts';
import { dispatchGatewayRequest } from './routing.ts';
import { EventStreamHub } from './stream-events.ts';

export interface GatewayRuntime {
  readonly server: http.Server;
  readonly config: CovenantConfig;
  readonly logger: Logger;
  readonly streamHub: EventStreamHub;
  readonly telemetry: TelemetryBus;
  close(): Promise<void>;
}

function applyHardenedHeaders(req: IncomingMessage, res: ServerResponse, config: CovenantConfig): boolean {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  );
  res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Permissions-Policy',
    'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=(), browsing-topics=()',
  );
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Cache-Control', 'no-store');

  const origin = req.headers.origin;
  if (typeof origin === 'string' && config.corsAllowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, traceparent');
  }
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return true;
  }
  return false;
}

export function createGatewayServer(
  overrides?: Partial<Record<string, string>>,
  options: { readonly silentLogs?: boolean } = {},
): GatewayRuntime {
  const config = getGatewayConfig(overrides);
  const logger = createLogger('gateway', config.logLevel, options.silentLogs ?? false);
  const telemetry = new TelemetryBus(200);
  const streamHub = new EventStreamHub(telemetry);
  const approvals = new ApprovalStore(config.repoRoot);
  const webhooks = new WebhookOutbox();
  const startedAtMs = Date.now();

  const server = http.createServer((req, res) => {
    if (applyHardenedHeaders(req, res, config)) {
      return;
    }
    dispatchGatewayRequest(req, res, {
      config,
      startedAtMs,
      approvals,
      telemetry,
      streamHub,
      webhooks,
    }).catch((err: unknown) => {
      logger.error('Unhandled gateway route failure', {
        reason: err instanceof Error ? err.message : 'unknown_error',
      });
      if (!res.headersSent) {
        res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Internal OpenClaw gateway error' }));
      }
    });
  });

  server.on('upgrade', (req, socket) => {
    const pathname = (req.url ?? '/').split('?')[0] || '/';
    if (pathname !== '/v1/gateway/events') {
      socket.destroy();
      return;
    }
    const auth = verifyGatewayAuth(req, config);
    if (!auth.authorized) {
      socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
      socket.destroy();
      return;
    }
    streamHub.handleWebSocketUpgrade(req, socket);
  });

  const close = (): Promise<void> =>
    new Promise((resolve) => {
      streamHub.closeAll();
      server.close(() => resolve());
    });

  return { server, config, logger, streamHub, telemetry, close };
}
