# Tool Policy: rust-core-api

Authorized over internal `TESS_AI_CORE_URL` with W3C `traceparent` headers. Never interpolate raw unsanitized text into upstream queries; always wrap untrusted input inside `<untrusted_evidence_*>` envelopes.
