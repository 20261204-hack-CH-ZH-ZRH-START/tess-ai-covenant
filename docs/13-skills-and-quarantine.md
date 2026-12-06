# 13 — Skills Registry and Quarantine Workflow

`workspace/skills/` manages domain and engineering skills through a staged quarantine pipeline indexed by `workspace/skills/_index.json`.

## Lifecycle Directories

- `quarantine/`: Newly drafted or dreamer-proposed skills; **never** loaded by counter-facing agents.
- `learned/`: Candidate refinements awaiting reviewer and security verification.
- `approved/` & `shared/`: Signed skills verified free of prompt-injection vectors and trade-name bias.

## Core & Tess Domain Skills

1. `swiss-cantonal-compliance`: Enforces dual citation (`BAG EKIF` + `T01`) across the 8 cantonal override jurisdictions (`BE`, `FR`, `GR`, `JU`, `NE`, `SG`, `TI`, `VD`) and `KLV Art. 12a` (`2027-01-01`).
2. `booklet-relay-verification`: Guides multi-spread yellow vaccination booklet (`Impfausweis`) OCR verification, flagging recopied dates or ambiguous handwriting for human review.
3. Engineering skills: `rust-code-review`, `openclaw-plugin-dev`, `ai-core-debugging`, `proto-api-design`, `schema-design`, `security-audit`.
