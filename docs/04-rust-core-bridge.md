# 04 — Rust Core Bridge (`tess-ai-core`)

`apps/gateway/src/bridge-to-rust.ts` connects the OpenClaw governance gateway (`:8082`) to the Rust deterministic solver and Kev-4B / Apertus decision stack (`TESS_AI_CORE_URL`, default `http://127.0.0.1:8081`).

## Wire Envelope (`tess.covenant.v1`)

Defined in `packages/proto-client/src/index.ts`:

- `traceparent`: W3C distributed trace header (`00-<traceId>-<spanId>-01`) propagated across HTTP boundaries.
- `sanitizedEnvelope`: User input wrapped inside a per-request cryptographic tag `<untrusted_evidence_<hex>>` after NFKC normalization and control-character stripping.
- `canton`, `locale`, `evaluationDate`, `rulePackVersion`: Explicit deterministic context; never inferred by an LLM.

## Resilient Deterministic Fallback

When `tess-ai-core` is unreachable (for example, during isolated container smoke tests), `forwardChatToRustCore` degrades gracefully to `evaluateDeterministicFallbackVerdict` in `packages/openclaw-bridge`:

- Evaluates the 3-axis Swiss rules (`BAG EKIF`, `T01` 8 cantonal overrides, `KLV Art. 12a 2027-01-01`).
- Enforces red-flag escalation (`A doctor is needed for this case`) for pregnancy, immunodeficiency, age `< 16`, post-exposure, or `< 3` prior dT doses.
- Tags `upstreamSource: "covenant-deterministic-fallback"` in telemetry so operators have complete visibility.
