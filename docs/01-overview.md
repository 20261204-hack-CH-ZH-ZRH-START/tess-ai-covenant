# 01 — Overview: Tess AI Covenant

`tess-ai-covenant` is the **OpenClaw & NemoClaw / NVIDIA OpenShell Sandboxed Governance Plane** for **Tess — The Trusted Vaccine Navigator**.

## Purpose

Swiss community pharmacists operate under tight time budgets (< 30 seconds per vaccination counter inquiry) while navigating three independent regulatory axes:

1. **BAG / EKIF Clinical Schedule** (`D01`–`D05`, frozen rule-pack `2026-12-02`)
2. **Cantonal Pharmacy Administration Scope** (`T01`, 26 cantons including 8 explicit override cantons: `BE`, `FR`, `GR`, `JU`, `NE`, `SG`, `TI`, `VD`)
3. **KLV Art. 12a / OKP Reimbursement** (effective `2027-01-01` cost-parity milestone)

`tess-ai-covenant` wraps the Rust deterministic decision engine (`tess-ai-core`) inside a verifiable OpenClaw governance boundary:

- **Zero-LLM Participation in Clinical/Legal Math**: Every interval, cantonal scope flag, and KLV coverage status comes from deterministic rule evaluation.
- **Synchronous 5-Stage Lifecycle Hooks**: Prompt-injection screening (`user-prompt-submit`), capability gating (`pre-tool-use`), VerifierAI invariant checks (`post-tool-use`), brand-neutrality & non-diagnosis rewrites (`pre-response`), and `Clear-Site-Data` RAM session destruction (`session-end`).
- **NemoClaw / NVIDIA OpenShell Sandbox**: Runs as UID/GID `65534:65534` (`nobody:nogroup`), default-deny external egress, read-only rootfs, and RAM-only (`tmpfs`) patient consultation sessions under Swiss FADP Art. 5c.
