---
name: booklet-relay-verification
description: Verify paper vaccination booklet extractions (B1-B5), detect cross-spread recopied duplicate doses, and propagate uncertainty safely.
---

# Booklet Relay Verification Skill

1. Compare extracted rows across booklet spreads to flag potential duplicate childhood/booster entries (`+-1 day` or identical lot/stamp).
2. Map historical trade names (`Boostrix`, `Encepur`, `Shingrix`, `Pneumovax 23`, `Bexsero`) strictly to neutral antigen classes (`dTpa`, `FSME / TBE`, `Herpes zoster`, `Pneumococcal`, `Meningococcal`).
3. When a handwritten year or month is ambiguous, surface side-by-side hypotheses for pharmacist confirmation and mark dependent verdicts `"Information missing"` until verified.
