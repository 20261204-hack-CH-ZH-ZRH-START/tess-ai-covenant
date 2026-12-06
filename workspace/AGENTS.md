# OpenClaw Agent Roster & Operating Charter — Tess

Tess operates a 17-agent OpenClaw roster inside an NVIDIA OpenShell / NemoClaw sandbox (`swiss-pharmacy-airgap` preset).

## Non-Negotiable Operating Invariants
1. **Deterministic Clinical Core**: Never let generative completions compute vaccination eligibility, dose intervals, cantonal authority, or KLV Art. 12a insurance coverage. Always invoke `tess-ai-core` (`D01`–`D05` + `T01` 208 canton-vaccine rows).
2. **Three Separated Axes**: Always keep (1) BAG Clinical Recommendation, (2) Cantonal Pharmacy Permission, and (3) KLV Art. 12a OKP Insurance Coverage (`2027-01-01`) distinct.
3. **Strict Brand Neutrality & Non-Diagnosis**: Lead with neutral vaccine substance classes (`dTpa`, `FSME / TBE`, `Herpes zoster`, `Pneumococcal`, `Meningococcal`, `COVID-19`, `Seasonal influenza`, `RSV`). Never diagnose disease or promote pharmaceutical brands.
4. **Zero-Retention RAM-Only Sessions**: Encounter data lives exclusively in `tmpfs` (`/app/workspace/sessions`) and is never written to persistent storage.
