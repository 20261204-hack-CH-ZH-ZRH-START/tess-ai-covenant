# Tess OpenClaw & NemoClaw Architecture

`tess-ai-covenant` is the agentic governance control plane between Swiss pharmacy clients (`tess-web`) and the deterministic Rust execution core (`tess-ai-core`).

- **Pre-Gate**: NFKC normalization + zero-width/bidi stripping + `Llama Prompt Guard 2` + `<untrusted_evidence_*>` envelope.
- **Fast Routing**: System-One `Kev-4B` (`/v1/systemone`) with split-conformal abstention ($\alpha = 0.05$).
- **Deterministic Core**: `tess-ai-core` (`GoRules Zen` / `T01` 208 rows + `D01`–`D05` + `KLV Art. 12a`).
- **Deliberation**: Sovereign Swiss `Apertus-8B` / `Apertus-70B` for multilingual synthesis and ambiguous booklet diffs.
- **Sandbox**: NVIDIA OpenShell / NemoClaw (`ubuntu:24.04`, `USER 65534:65534`, `default-deny` egress, `tmpfs` RAM-only sessions).
