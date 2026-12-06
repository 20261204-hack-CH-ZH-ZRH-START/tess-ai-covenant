# 09 — Zero-Trust Prompt Injection Defense

Every external string — counter chat text, OCR spans from synthetic vaccination booklets, webhook payloads, and upstream summaries — is treated as **untrusted data**.

## Multi-Layer Controls

1. **Canonicalization**: `String.prototype.normalize('NFKC')` collapses homoglyphs and compatibility forms before regex inspection; zero-width joiners (`U+200B`..`U+200F`) and bidirectional overrides (`U+202A`..`U+202E`, `U+2066`..`U+2069`) are stripped and logged as findings.
2. **Randomized Structural Delimiters**: Untrusted input is wrapped in `<untrusted_evidence_<random8hex>>` so an attacker cannot predict or close the tag (`</untrusted_evidence_...>` attempts score `0.90` and are blocked immediately).
3. **Strict Input Schemas**: `packages/schema-client` rejects unknown JSON properties (`400 Bad Request`), caps body size at `NEMOCLAW_MAX_BODY_BYTES` (`65536` bytes), and restricts `canton` and `locale` to closed enums.
4. **Privilege Separation**: Even if natural-language phrasing is manipulated, LLMs have **zero write access** to the 3-axis verdict pills, cantonal permissions, or approval states.
