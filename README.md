# Tess AI Covenant (`tess-ai-covenant`)

OpenClaw and **NemoClaw / NVIDIA OpenShell** sandboxed governance plane for **Tess — The Trusted Vaccine Navigator**.

`tess-ai-covenant` wraps the deterministic Swiss vaccination solver (`tess-ai-core`) in a verifiable governance gateway on port `8082`: synchronous prompt-injection screening, `Forbid-Wins` tool capability policies, antigen-neutral and non-diagnostic response guardrails, human-in-the-loop pharmacist approvals, real-time SSE/WebSocket trace streaming, and RAM-only (`tmpfs`) patient consultation state.

---

## Architecture Overview

- **`apps/gateway`**: Zero-external-bloat Node 22 HTTP + SSE + RFC 6455 WebSocket server (`GET /healthz`, `POST /v1/gateway/chat`, `GET /v1/gateway/governance`, `POST /v1/gateway/approvals/:id`, `GET /v1/gateway/events`, `POST /v1/gateway/sessions/:id/wipe`).
- **`apps/dashboard`**: Governance cockpit with 23 typed React panels (`AgentPanel` through `RuntimeHealthPanel`).
- **`apps/cli`**: 10-command operator CLI (`dev`, `doctor`, `gateway`, `sync-proto`, `sync-schemas`, `sync-workspace`, `install-skills`, `sandbox-status`, `sandbox-logs`, `policy-apply`).
- **`apps/worker`**: Scheduled RAM-TTL sweeps, rule-pack integrity verification, and offline zero-PII dreaming consolidation.
- **`packages/*`**: 14 shared TypeScript packages (`openclaw-bridge`, `proto-client`, `schema-client`, `config`, `logger`, `guardrails-client`, `telemetry-client`, `sandbox-client`, `policy-client`, `webhook-client`, `outcome-client`, `dreaming-client`, `verification-client`, `orchestration-client`).
- **`workspace/*`, `openclaw/*`, `hooks/*`, `plugins/*`, `permissions/*`**: 17 specialized OpenClaw agents, 5 synchronous lifecycle hooks, 17 governance plugins, and NemoClaw / NVIDIA OpenShell isolation presets (`swiss-pharmacy-airgap`).

### Styling Approach (`apps/dashboard`)

The governance cockpit uses CSS Modules (`DashboardPanelsStyles.module.css`, `BentoCardStyles.module.css`) and semantic theme variables in `apps/dashboard/src/styles/globals.css` (`#050808` obsidian dark canvas, `#5CE5C5` bioluminescent mint accent, and `#F6F9F8` light clinical mode). All spacing, typography, and mobile-first `min-width` breakpoints are authored in `rem` units with zero inline styles.

---

## Prerequisites

- **Node.js `>= 22.6.0`** (runs TypeScript natively via `--experimental-strip-types`)
- **pnpm `>= 9.0.0`** (workspace lockfile management in CI)
- Optional local container runtime: **Docker Compose** or **Apple `container` CLI**

---

## Configuration

Copy `.env.example` to `.env` for local development (`.env` is gitignored):

```bash
cp .env.example .env
```

Key environment variables (all loaded via `packages/config/src/index.ts` and `apps/gateway/src/config.ts`):

| Variable | Default | Purpose |
|----------|---------|---------|
| `OPENCLAW_HOST` | `127.0.0.1` | Loopback bind in local dev; set to `0.0.0.0` inside containers |
| `TESS_AI_COVENANT_PORT` | `8082` | OpenClaw governance HTTP/SSE/WebSocket port |
| `TESS_AI_COVENANT_WORKER_PORT` | `8089` | Background worker health probe port |
| `TESS_AI_CORE_URL` | `http://127.0.0.1:8081` | Upstream Rust deterministic solver endpoint |
| `TESS_RULE_PACK_VERSION` | `2026-12-02` | Frozen Swiss BAG/EKIF & T01 rule-pack version |
| `TESS_KLV_EFFECTIVE_DATE` | `2027-01-01` | KLV Art. 12a cost-parity reference anchor |
| `NEMOCLAW_POLICY_PRESET` | `swiss-pharmacy-airgap` | Active NemoClaw / NVIDIA OpenShell sandbox preset |
| `NEMOCLAW_DEFAULT_DENY_EGRESS` | `true` | Blocks public internet egress by default |
| `NEMOCLAW_RAM_ONLY_SESSIONS` | `true` | Enforces RAM-only ephemeral consultation sessions |
| `OPENCLAW_AUTH_MODE` | `optional-local` | Set to `bearer-required` in staging/production |

---

## Running Locally

### 1. Direct Node 22 Execution

```bash
# Start the OpenClaw governance gateway on http://127.0.0.1:8082
npm run dev

# Start the background RAM-sweep and integrity worker
npm run worker

# Run the operator CLI doctor check
npm run cli -- doctor
```

### 2. Local Docker Compose

> `docker-compose.yml` is strictly for local development and integration verification. Cloud deployments build remotely on Azure Container Registry (`az acr build`) and run on Azure Container Apps with NemoClaw / NVIDIA OpenShell sandbox policies.

```bash
cp .env.example .env
docker compose up
```

### 3. Apple `container` CLI (macOS)

```bash
container run --rm -p 127.0.0.1:8082:8082 \
  -e OPENCLAW_HOST=0.0.0.0 \
  -e TESS_AI_COVENANT_PORT=8082 \
  --read-only --tmpfs /tmp --tmpfs /run/tess-sessions \
  tess-ai-covenant:dev
```

---

## Development & Verification Workflow

```bash
# Typecheck gateway, packages, CLI, worker, and 23-panel React dashboard
./node_modules/.bin/tsc --noEmit && ./node_modules/.bin/tsc -p apps/dashboard/tsconfig.json --noEmit

# Run unit, integration, E2E, and SSE/WebSocket smoke test suites
npm test

# Validate workspace manifests, YAML permissions, OpenShell policies, env sync, and secret scan
npm run validate

# Run standalone live gateway smoke check
npm run smoke
```

---

## Repository Guides

Detailed guides for every subsystem live in [`./docs/`](./docs/01-overview.md):

- [`01-overview.md`](./docs/01-overview.md) · [`02-architecture.md`](./docs/02-architecture.md) · [`03-gateway-api.md`](./docs/03-gateway-api.md) · [`04-rust-core-bridge.md`](./docs/04-rust-core-bridge.md)
- [`05-workspace-layout.md`](./docs/05-workspace-layout.md) · [`06-agent-roster.md`](./docs/06-agent-roster.md) · [`07-lifecycle-hooks.md`](./docs/07-lifecycle-hooks.md) · [`08-guardrails-and-brand-neutrality.md`](./docs/08-guardrails-and-brand-neutrality.md)
- [`09-zero-trust-prompt-injection.md`](./docs/09-zero-trust-prompt-injection.md) · [`10-nemoclaw-openshell-sandbox.md`](./docs/10-nemoclaw-openshell-sandbox.md) · [`11-ram-only-session-privacy.md`](./docs/11-ram-only-session-privacy.md) · [`12-permissions-and-approvals.md`](./docs/12-permissions-and-approvals.md)
- [`13-skills-and-quarantine.md`](./docs/13-skills-and-quarantine.md) · [`14-dreaming-and-refinement.md`](./docs/14-dreaming-and-refinement.md) · [`15-outcomes-and-verification.md`](./docs/15-outcomes-and-verification.md) · [`16-team-orchestration.md`](./docs/16-team-orchestration.md)
- [`17-webhooks-and-outbox.md`](./docs/17-webhooks-and-outbox.md) · [`18-dashboard-cockpit.md`](./docs/18-dashboard-cockpit.md) · [`19-cli-and-worker-operations.md`](./docs/19-cli-and-worker-operations.md) · [`20-container-and-azure-deployment.md`](./docs/20-container-and-azure-deployment.md)
