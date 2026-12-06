---
name: proto-api-design
description: Design backward-compatible Protobuf v3 contracts for System-One (/v1/systemone) and 3-axis verdicts.
---

# Proto API Design Skill

1. Keep `DecisionRequestEnvelope` and `PolicyVerdictEnvelope` strictly versioned (`tess.covenant.v1`).
2. Separate `bagClinicalStatus`, `cantonalPharmacyPermission`, and `klvOkpCoverage2027` fields explicitly.
