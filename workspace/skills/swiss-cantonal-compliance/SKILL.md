---
name: swiss-cantonal-compliance
description: Navigate all 26 Swiss cantonal pharmacy vaccination laws, the 8 statutory overrides over pharmaSuisse, and KLV Art. 12a (2027-01-01).
---

# Swiss Cantonal Compliance Skill

1. Evaluate all 3 independent axes:
   - **Axis 1 (Clinical)**: BAG / EKIF Schweizerischer Impfplan (`D01`–`D05`).
   - **Axis 2 (Cantonal Pharmacy Authority)**: `T01` 208 canton-vaccine matrix across all 26 cantons.
   - **Axis 3 (Insurance)**: `KLV Art. 12a` Basic Insurance (OKP) effective `2027-01-01`.
2. On the 8 cantons where statutory cantonal health law overrides `pharmaSuisse` (`AG`, `BE`, `FR`, `GE`, `NE`, `SO`, `TI`, `VD`), **always cite both** the statutory cantonal provision and `T01`.
3. Immediately output `"A doctor is needed for this case"` when any red flag applies (`Pregnancy`, `Immunodeficiency`, `Age < 16`, `Post-exposure`, `< 3 dT primary doses`).
