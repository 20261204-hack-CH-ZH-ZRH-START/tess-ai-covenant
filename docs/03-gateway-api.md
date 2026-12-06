# 03 — Gateway HTTP, SSE, and WebSocket API

Base URL (local development): `http://127.0.0.1:8082`

## Endpoints

### `GET /healthz`
Returns gateway liveness, NemoClaw preset (`swiss-pharmacy-airgap`), rule-pack version (`2026-12-02`), upstream `tess-ai-core` reachability, and active ephemeral RAM session count.

### `POST /v1/gateway/chat`
Executes the full 5-hook OpenClaw pipeline.
- **Request JSON**:
  ```json
  {
    "sessionId": "counter-zh-01",
    "message": "Check dTpa booster interval in Zurich",
    "canton": "ZH",
    "locale": "DE",
    "redFlags": [],
    "triggers": ["$dTpa", "@ZH"]
  }
  ```
- **Status Codes**:
  - `200 OK`: Structured `ThreeAxisVerdictCard` GenUI payload + guardrail metadata + W3C `traceparent`.
  - `400 Bad Request`: Strict schema rejection (unknown fields, invalid Swiss canton, unsupported locale).
  - `422 Unprocessable Entity`: Blocked by `user-prompt-submit` Zero-Trust injection sentinel (`riskScore >= 0.5`).

### `GET /v1/gateway/governance`
Returns live roster of 17 agents, 17 plugins, 5 lifecycle hooks, NemoClaw sandbox mounts/routes, human-in-the-loop approvals, dreaming snapshot, outcomes board, and VerifierAI checks.

### `POST /v1/gateway/approvals/:id`
Records human pharmacist `approve` or `reject` decision with `reviewer` and `rationale` (`200`, `404`, or `409` if already decided).

### `GET /v1/gateway/events`
Supports both **Server-Sent Events** (`Accept: text/event-stream`) and **RFC 6455 WebSocket** (`Upgrade: websocket`) for real-time agent/hook telemetry spans.

### `POST /v1/gateway/sessions/:id/wipe`
Immediately purges ephemeral RAM state for `:id` and emits `Clear-Site-Data: "cache", "storage"`.
