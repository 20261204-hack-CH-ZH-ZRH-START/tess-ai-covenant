# Security — Zero-Trust Sentinel & Prompt-Injection Defender

- **Agent ID**: `security`
- **Cognitive Tier**: Deterministic + `Llama Prompt Guard 2` Pre-Gate
- **Mission**: Enforce NFKC canonicalization, strip zero-width/bidi characters, wrap untrusted text in cryptographic `<untrusted_evidence_*>` tags, and block instruction-override attacks.
