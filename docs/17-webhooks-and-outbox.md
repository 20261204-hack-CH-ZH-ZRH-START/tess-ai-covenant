# 17 — Webhooks, HMAC Signing, and Outbox Egress Control

`workspace/webhooks/` and `packages/webhook-client` provide audited internal event notifications (`notify-dashboard`, `github-issue`, `slack-notify`, `ci-trigger`).

## Default-Deny External Egress Enforcement

- When `NEMOCLAW_DEFAULT_DENY_EGRESS=true` (the default in all Swiss pharmacy presets), only loopback/internal dashboard notifications (`notify-dashboard`) are dispatched automatically.
- Any external webhook channel (`github-issue`, `slack-notify`, `ci-trigger`) is immediately marked `blocked_egress` unless an operator explicitly authorizes it via the `WebhookApprovalPrompt` governance gate.
- Every outbox item computes an `HMAC-SHA256` signature using `OPENCLAW_WEBHOOK_SECRET` (loaded from environment/secret manager) and records a PII-scrubbed cryptographic payload digest in `WebhookAuditLog`.
