# tess-ai-core Integration Guide

`apps/gateway/src/bridge-to-rust.ts` forwards sanitized `DecisionRequestEnvelope` payloads to `TESS_AI_CORE_URL` with W3C `traceparent` propagation and bounded timeout (`TESS_AI_CORE_TIMEOUT_MS`). When `tess-ai-core` is unreachable in standalone tests, the gateway executes its deterministic 3-axis fallback while flagging `upstreamSource: "covenant-deterministic-fallback"`.
