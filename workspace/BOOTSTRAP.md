# BOOTSTRAP — Cold-Start Verification Sequence

1. Load validated environment configuration via `packages/config` (zero hardcoded hosts or URLs).
2. Verify NemoClaw / NVIDIA OpenShell runtime invariants (`UID 65534`, `default-deny` egress, `tmpfs` `/app/workspace/sessions`).
3. Load frozen `2026-12-02` rule-pack metadata and verify KLV Art. 12a anchor (`2027-01-01`).
4. Register all 17 OpenClaw agents, 17 plugins, and 5 lifecycle hooks.
5. Expose `/healthz`, `/v1/gateway/chat`, `/v1/gateway/governance`, `/v1/gateway/approvals/:id`, and `/v1/gateway/events`.
