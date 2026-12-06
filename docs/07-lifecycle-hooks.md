# 07 — Synchronous Lifecycle Hooks

All five hooks under `hooks/` execute synchronously in the request path with sub-5ms overhead.

1. **`hooks/user-prompt-submit`**:
   - Applies Unicode `NFKC` normalization and strips zero-width / bidirectional override characters.
   - Scores prompt-injection and role-hijack patterns; blocks requests at `riskScore >= 0.5` with HTTP `422`.
   - Wraps untrusted text inside `<untrusted_evidence_<random8hex>>`.
2. **`hooks/pre-tool-use`**:
   - Evaluates `evaluateToolCapability(agentId, toolName)` using `Forbid-Wins` precedence (`deny.yaml` > `ask.yaml` > `allow.yaml` > default-deny).
3. **`hooks/post-tool-use`**:
   - Runs `VerifierAI` checks across the 3-axis verdict: verifies citation presence (`D01`–`D05`), dual citation when a `T01` cantonal override applies, `2027-01-01` KLV anchor, and `ramOnlySessions === true`.
4. **`hooks/pre-response`**:
   - Rewrites unprompted vaccine trade names to neutral antigen-class descriptions (while preserving documented historical booklet evidence when `bookletId` is present).
   - Replaces diagnostic claims and prepends `A doctor is needed for this case.` whenever clinical red flags are present.
   - Scrubs any accidental token/credential patterns.
5. **`hooks/session-end`**:
   - Deletes ephemeral session metadata from in-process RAM and returns `Clear-Site-Data: "cache", "storage"`.
