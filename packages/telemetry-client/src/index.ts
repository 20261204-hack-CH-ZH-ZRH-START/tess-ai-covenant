import crypto from 'node:crypto';
import { EventEmitter } from 'node:events';

export type TraceEventKind =
  | 'hook.user_prompt_submit'
  | 'hook.pre_tool_use'
  | 'bridge.rust_core_call'
  | 'hook.post_tool_use'
  | 'hook.pre_response'
  | 'hook.session_end'
  | 'approval.updated'
  | 'verifier.checked'
  | 'sandbox.audit';

export interface GovernanceTraceEvent {
  readonly id: string;
  readonly timestamp: string;
  readonly kind: TraceEventKind;
  readonly traceparent: string;
  readonly agentId: string;
  readonly status: 'ok' | 'blocked' | 'escalated' | 'fallback';
  readonly latencyMs: number;
  readonly summary: string;
  readonly metadata: Record<string, unknown>;
}

export class TelemetryBus {
  private readonly emitter = new EventEmitter();
  private readonly buffer: GovernanceTraceEvent[] = [];
  private readonly maxBufferSize: number;

  public constructor(maxBufferSize: number = 200) {
    this.maxBufferSize = maxBufferSize;
    this.emitter.setMaxListeners(100);
  }

  public record(event: Omit<GovernanceTraceEvent, 'id' | 'timestamp'>): GovernanceTraceEvent {
    const fullEvent: GovernanceTraceEvent = {
      id: `evt_${crypto.randomUUID()}`,
      timestamp: new Date().toISOString(),
      ...event,
    };
    this.buffer.push(fullEvent);
    if (this.buffer.length > this.maxBufferSize) {
      this.buffer.shift();
    }
    this.emitter.emit('trace', fullEvent);
    return fullEvent;
  }

  public recent(limit: number = 50): readonly GovernanceTraceEvent[] {
    return this.buffer.slice(-Math.max(1, limit));
  }

  public subscribe(listener: (event: GovernanceTraceEvent) => void): () => void {
    this.emitter.on('trace', listener);
    return () => {
      this.emitter.off('trace', listener);
    };
  }

  public stats(): {
    readonly totalBuffered: number;
    readonly p95LatencyMs: number;
    readonly blockedCount: number;
  } {
    if (this.buffer.length === 0) {
      return { totalBuffered: 0, p95LatencyMs: 0, blockedCount: 0 };
    }
    const sortedLatencies = this.buffer.map((item) => item.latencyMs).sort((a, b) => a - b);
    const p95Index = Math.min(sortedLatencies.length - 1, Math.floor(sortedLatencies.length * 0.95));
    const blockedCount = this.buffer.filter((item) => item.status === 'blocked').length;
    return {
      totalBuffered: this.buffer.length,
      p95LatencyMs: sortedLatencies[p95Index] ?? 0,
      blockedCount,
    };
  }
}
