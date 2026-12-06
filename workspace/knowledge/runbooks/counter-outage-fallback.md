# Runbook: Upstream tess-ai-core Outage Fallback

1. Gateway detects timeout or connection refusal on `TESS_AI_CORE_URL`.
2. `bridge-to-rust.ts` switches to deterministic local 3-axis evaluation (`D01`, `T01`, `D04`) and emits `status: "fallback"` trace span.
3. Operator checks `tess-ai-core` container health while counter service remains available.
