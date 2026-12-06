import crypto from 'node:crypto';

export interface WebhookOutboxEntry {
  readonly id: string;
  readonly channel: 'notify-dashboard' | 'github-issue' | 'slack-notify' | 'ci-trigger';
  readonly eventType: string;
  readonly status: 'queued_awaiting_approval' | 'blocked_by_egress_policy' | 'dispatched';
  readonly signatureSha256: string;
  readonly createdAt: string;
}

export function signWebhookPayload(payloadJson: string, hmacSecret: string): string {
  return crypto.createHmac('sha256', hmacSecret).update(payloadJson).digest('hex');
}

export class WebhookOutbox {
  private readonly entries: WebhookOutboxEntry[] = [];

  public enqueue(params: {
    readonly channel: WebhookOutboxEntry['channel'];
    readonly eventType: string;
    readonly payload: Record<string, unknown>;
    readonly hmacSecret: string;
    readonly defaultDenyEgress: boolean;
  }): WebhookOutboxEntry {
    const serialized = JSON.stringify(params.payload);
    const entry: WebhookOutboxEntry = {
      id: `wh_${crypto.randomUUID()}`,
      channel: params.channel,
      eventType: params.eventType,
      status: params.defaultDenyEgress && params.channel !== 'notify-dashboard'
        ? 'blocked_by_egress_policy'
        : 'queued_awaiting_approval',
      signatureSha256: signWebhookPayload(serialized, params.hmacSecret),
      createdAt: new Date().toISOString(),
    };
    this.entries.push(entry);
    return entry;
  }

  public list(): readonly WebhookOutboxEntry[] {
    return [...this.entries];
  }
}
