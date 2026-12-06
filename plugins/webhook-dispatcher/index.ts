import { WebhookOutbox, signWebhookPayload } from '../../packages/webhook-client/src/index.ts';

export const webhookDispatcherPlugin = {
  id: 'webhook-dispatcher',
  version: '1.0.0',
  category: 'integrations',
  createOutbox: () => new WebhookOutbox(),
  signPayload: signWebhookPayload,
};
