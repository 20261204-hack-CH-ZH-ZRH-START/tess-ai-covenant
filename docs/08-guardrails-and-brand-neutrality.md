# 08 — Guardrails, Brand Neutrality, and Non-Diagnosis

## Brand Neutrality Policy

Tess is a trusted public-health-aligned Swiss pharmacy navigator, never a promotional channel:

- Unprompted commercial vaccine names (`Boostrix`, `Shingrix`, `Encepur`, `FSME-Immun`, `Prevenar`, `Pneumovax`, `Bexsero`, `Comirnaty`, `Spikevax`, `Arexvy`) are automatically rewritten by `packages/guardrails-client` to neutral antigen classes (`dTpa`, `Recombinant herpes zoster vaccine`, `FSME / TBE vaccine`, etc.).
- **Historical Booklet Exception**: When auditing a physical yellow vaccination booklet (`bookletId` supplied) and citing a `documented booklet entry <Brand>`, the verbatim historical record is preserved for pharmacist verification while recommendations remain antigen-neutral.

## Non-Diagnostic Boundary & Red-Flag Escalation

Tess never diagnoses illness or prescribes medication. Whenever any red-flag indicator is present (`pregnancy`, `immunodeficiency`, `age_under_16`, `post-exposure`, `less_than_3_dt`), both the deterministic solver and `hooks/pre-response` enforce:

- Cantonal permission pill: **`A doctor is needed for this case`**
- Explicit physician-referral lead-in before any general schedule context is shown.
