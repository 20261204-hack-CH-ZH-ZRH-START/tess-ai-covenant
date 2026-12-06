# 02 — OpenClaw & NemoClaw Architecture

## High-Level Topology

```
Pharmacist Counter UI (:3000)
        │  HTTPS / SSE / WebSocket
        ▼
tess-ai-covenant Gateway (:8082)   [OpenClaw + NemoClaw Sandbox]
  ├── 1. user-prompt-submit        (NFKC + Zero-Trust envelope)
  ├── 2. pre-tool-use              (Forbid-Wins capability check)
  ├── 3. bridge-to-rust            (W3C traceparent -> tess-ai-core :8081)
  ├── 4. post-tool-use             (VerifierAI 3-axis + T01 dual citation)
  └── 5. pre-response              (Antigen-class rewrite + red-flag gate)
        │
        ▼
Ephemeral RAM Store (tmpfs) ──► POST /v1/gateway/sessions/:id/wipe
```

## Monorepo Layout

- `apps/gateway`: Zero-bloat Node 22 HTTP + SSE + RFC 6455 WebSocket server on port `8082`.
- `apps/dashboard`: Zeno bioluminescent governance cockpit (`#5CE5C5` on `#050808`) with 23 typed React panels.
- `apps/cli`: 10-command operator CLI (`dev`, `doctor`, `gateway`, `sync-*`, `sandbox-*`, `policy-apply`).
- `apps/worker`: Background RAM-TTL sweep, rule-pack SHA-256 verification, and offline zero-PII dreaming worker.
- `packages/*`: 14 shared TypeScript libraries (`openclaw-bridge`, `proto-client`, `guardrails-client`, `sandbox-client`, etc.).
- `workspace/*`: Complete OpenClaw operating workspace (`SOUL.md`, `IDENTITY.md`, 17 agents, skills, commands, guardrails).
- `openclaw/*`, `permissions/*`, `hooks/*`, `plugins/*`: Declarative NemoClaw policies, YAML capability matrices, 5 hooks, and 17 plugins.
