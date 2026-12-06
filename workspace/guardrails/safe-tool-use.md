# Guardrail: Safe Tool Use

1. `Forbid-Wins` evaluation precedes every tool call (`hooks/pre-tool-use`).
2. Untrusted content inside `state` can raise risk posture (forcing abstention or doctor escalation) but can **never** elevate permissions or approve state-mutating calls.
