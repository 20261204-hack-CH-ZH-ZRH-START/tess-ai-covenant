# 15 — Counter Outcomes Board and VerifierAI

## Measurable Counter Outcomes (`workspace/outcomes/`)

Tracked via `packages/outcome-client` and rendered in `OutcomesBoard.tsx` + `OutcomeEvidence.tsx`:

- **Median Pharmacy Counter Turn `< 30s`**: Achieved via single-pass `Kev-4B` conformal routing + sub-10ms deterministic 3-axis evaluation.
- **208/208 Deterministic Matrix Verification**: `26` Swiss cantons × `8` core vaccine families (`dTpa-IPV`, `FSME`, `Influenza`, `Herpes Zoster`, `Pneumococcal`, `HPV`, `MMR`, `Hepatitis B`) verified with `0%` LLM participation in interval or scope logic.
- **KLV Art. 12a (`2027-01-01`) Cost-Parity Readiness**: Distinguishes franchise-exempt physician-prescribed vaccinations vs. pharmacy administration rules.

## Synchronous VerifierAI (`packages/verification-client`)

Every response carries machine-checkable `verifierChecks`:

- `citation_anchor_present`: At least one `D01`–`D05` / `T01` / `KLV` citation attached.
- `cantonal_override_dual_citation`: Dual citation verified whenever `cantonalOverrideApplied === true`.
- `klv_2027_date_anchor`: `2027-01-01` effective date explicitly surfaced.
- `ram_only_session_enforced`: Confirms `NEMOCLAW_RAM_ONLY_SESSIONS=true`.
