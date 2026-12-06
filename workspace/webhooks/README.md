# Webhook Outbox & Egress Governance

All outbound notifications enter an in-memory outbox signed with `HMAC-SHA256` (`OPENCLAW_WEBHOOK_SECRET`).
Under the `swiss-pharmacy-airgap` preset (`NEMOCLAW_DEFAULT_DENY_EGRESS=true`), external channels (`github-issue`, `slack-notify`, `ci-trigger`) are **blocked at the egress gate** unless explicitly unlocked in CI/ops environments and approved by a human operator. Zero patient data may ever appear in any webhook payload.
