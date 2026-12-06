---
name: security-audit
description: Audit prompts, configs, and containers for prompt injection, secret leaks, and NemoClaw airgap compliance.
---

# Security Audit Skill

1. Verify NFKC normalization, zero-width/bidi stripping, and `<untrusted_evidence_*>` boundary tags.
2. Confirm `USER 65534:65534`, `read_only: true`, `default-deny` egress, and `tmpfs` RAM-only sessions.
3. Run `scripts/secret-scan.ts` and `git check-ignore -v .env`.
