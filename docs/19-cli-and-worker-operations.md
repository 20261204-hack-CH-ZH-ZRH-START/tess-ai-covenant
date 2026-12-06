# 19 — CLI and Background Worker Operations

## Operator CLI (`apps/cli`)

Run any of the 10 built-in commands directly with Node 22+:

```bash
node --experimental-strip-types apps/cli/src/index.ts doctor
node --experimental-strip-types apps/cli/src/index.ts dev --dry-run
node --experimental-strip-types apps/cli/src/index.ts gateway
node --experimental-strip-types apps/cli/src/index.ts sync-proto
node --experimental-strip-types apps/cli/src/index.ts sync-schemas
node --experimental-strip-types apps/cli/src/index.ts sync-workspace
node --experimental-strip-types apps/cli/src/index.ts install-skills
node --experimental-strip-types apps/cli/src/index.ts sandbox-status
node --experimental-strip-types apps/cli/src/index.ts sandbox-logs
node --experimental-strip-types apps/cli/src/index.ts policy-apply swiss-pharmacy-airgap
```

## Background Worker (`apps/worker`)

`node --experimental-strip-types apps/worker/src/index.ts` runs an internal health probe on `TESS_AI_COVENANT_WORKER_PORT` (`8089`) and executes scheduled governance jobs:

- `session-ram-sweep`: Evicts expired ephemeral consultation IDs older than `NEMOCLAW_SESSION_TTL_SECONDS`.
- `rule-pack-integrity`: Verifies workspace manifest presence and `TESS_RULE_PACK_VERSION` (`2026-12-02`) alignment.
- `dreaming-consolidation` & `telemetry-compaction`: Compacts ring-buffer metrics with zero patient data.
