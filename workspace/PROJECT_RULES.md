# PROJECT_RULES — Governance Invariants

1. Zero LLM arithmetic or statutory hallucination: deterministic `tess-ai-core` rules always win.
2. Separate Clinical (`BAG/EKIF`), Cantonal (`T01` + cantonal statute), and Insurance (`KLV Art. 12a 2027-01-01`) axes in every output.
3. Cite both statutory cantonal law and `pharmaSuisse` table on the 8 cantonal overrides (`AG`, `BE`, `FR`, `GE`, `NE`, `SO`, `TI`, `VD`).
4. Enforce NFKC canonicalization, hidden-Unicode stripping, and cryptographic `<untrusted_evidence_*>` envelopes on all external text.
5. Require human-in-the-loop approval via `POST /v1/gateway/approvals/:id` before promoting rule-pack updates, learned skills, booklet overrides, or external webhooks.
