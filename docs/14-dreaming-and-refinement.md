# 14 — Offline Dreaming and Institutional Memory Refinement

`workspace/dreaming/` and `packages/dreaming-client` implement **Zero-PII Offline Consolidation**.

## Strict Data-Source Rule

Dreaming jobs (`apps/worker/src/jobs/dreaming-consolidation.ts`) operate **exclusively** on:

- Aggregate latency histograms and conformal abstention rates (`telemetry/events/`)
- Rule-pack version diffs and `T01` citation coverage counts
- Anonymized guardrail rewrite counters (e.g., how often trade-name rewrites triggered)

Patient messages, vaccination dates, and booklet scans are **never** written to disk and are structurally inaccessible to offline dreaming.

## Proposal Staging

1. `dreamer` writes candidate improvements to `workspace/dreaming/proposals/`.
2. `verifier` and `security` audit the proposal against `SOUL.md` and `PROJECT_RULES.md`.
3. A human operator promotes accepted items to `workspace/dreaming/accepted/` or archives rejected items in `workspace/dreaming/rejected/` (for example, rejecting any unverified manufacturer leaflet ingestion).
