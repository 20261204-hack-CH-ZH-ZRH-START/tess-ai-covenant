import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Duplex } from 'node:stream';
import type { GovernanceTraceEvent, TelemetryBus } from '../../../packages/telemetry-client/src/index.ts';

const WS_MAGIC_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function encodeWebSocketTextFrame(payload: string): Buffer {
  const data = Buffer.from(payload, 'utf8');
  const length = data.byteLength;
  if (length < 126) {
    return Buffer.concat([Buffer.from([0x81, length]), data]);
  }
  if (length < 65536) {
    const header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(length, 2);
    return Buffer.concat([header, data]);
  }
  const header = Buffer.alloc(10);
  header[0] = 0x81;
  header[1] = 127;
  header.writeBigUInt64BE(BigInt(length), 2);
  return Buffer.concat([header, data]);
}

export class EventStreamHub {
  private readonly sseClients = new Set<ServerResponse>();
  private readonly wsSockets = new Set<Duplex>();
  private readonly bus: TelemetryBus;
  private readonly unsubscribeBus: () => void;

  public constructor(bus: TelemetryBus) {
    this.bus = bus;
    this.unsubscribeBus = this.bus.subscribe((evt) => this.broadcast(evt));
  }

  private broadcast(event: GovernanceTraceEvent): void {
    const json = JSON.stringify(event);
    const ssePayload = `event: trace\ndata: ${json}\n\n`;
    for (const res of this.sseClients) {
      if (!res.writableEnded) {
        res.write(ssePayload);
      }
    }
    const wsFrame = encodeWebSocketTextFrame(json);
    for (const sock of this.wsSockets) {
      if (!sock.destroyed) {
        sock.write(wsFrame);
      }
    }
  }

  public handleSse(req: IncomingMessage, res: ServerResponse): void {
    res.writeHead(200, {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-store',
      connection: 'keep-alive',
      'x-accel-buffering': 'no',
    });
    const hello = JSON.stringify({ status: 'connected', buffered: this.bus.recent(10).length });
    res.write(`event: connected\ndata: ${hello}\n\n`);
    for (const recentEvent of this.bus.recent(10)) {
      res.write(`event: trace\ndata: ${JSON.stringify(recentEvent)}\n\n`);
    }
    this.sseClients.add(res);
    const heartbeat = setInterval(() => {
      if (!res.writableEnded) {
        res.write(': keepalive\n\n');
      }
    }, 15000);
    heartbeat.unref();
    req.on('close', () => {
      clearInterval(heartbeat);
      this.sseClients.delete(res);
    });
  }

  public handleWebSocketUpgrade(req: IncomingMessage, socket: Duplex): boolean {
    const key = req.headers['sec-websocket-key'];
    if (typeof key !== 'string' || key.trim().length === 0) {
      socket.destroy();
      return false;
    }
    const accept = crypto.createHash('sha1').update(`${key.trim()}${WS_MAGIC_GUID}`).digest('base64');
    const headers = [
      'HTTP/1.1 101 Switching Protocols',
      'Upgrade: websocket',
      'Connection: Upgrade',
      `Sec-WebSocket-Accept: ${accept}`,
      '\r\n',
    ];
    socket.write(headers.join('\r\n'));
    this.wsSockets.add(socket);
    socket.write(encodeWebSocketTextFrame(JSON.stringify({ type: 'connected', recent: this.bus.recent(10) })));
    socket.on('close', () => this.wsSockets.delete(socket));
    socket.on('error', () => this.wsSockets.delete(socket));
    return true;
  }

  public closeAll(): void {
    this.unsubscribeBus();
    for (const res of this.sseClients) {
      res.end();
    }
    this.sseClients.clear();
    for (const sock of this.wsSockets) {
      sock.destroy();
    }
    this.wsSockets.clear();
  }
}
