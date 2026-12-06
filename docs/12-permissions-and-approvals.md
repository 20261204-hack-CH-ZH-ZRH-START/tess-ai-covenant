# 12 — Permissions (`Forbid-Wins`) and Human Approvals

## Declarative Capability Matrix (`permissions/`)

- `deny.yaml`: Unconditional ceiling (`shell.exec_arbitrary`, `fs.write_patient_record_disk`, `net.external_http_post`, `git.force_push`, `clinical.prescribe_or_diagnose`). Overrides all other rules.
- `ask.yaml`: Capabilities requiring explicit human pharmacist sign-off (`rule_pack.promote`, `skills.promote_from_quarantine`, `booklet.override_ambiguous_dose`, `webhook.dispatch_external`).
- `allow.yaml`: Read-only deterministic counter tools (`rust_core.evaluate_three_axis`, `rust_core.lookup_canton_t01`, `booklet.propose_relay_diff`, `session.wipe_ram`).
- `channels.yaml`, `agents.yaml`, `environments/{development,staging,production}.yaml`: Per-channel and environment-tier tightening.

## Human-in-the-Loop Approvals (`approvals/`)

`apps/gateway/src/approvals.ts` loads `approvals/{pending,approved,rejected,policies}` and exposes `POST /v1/gateway/approvals/:id`. Every decision requires:

- `decision`: `"approve"` or `"reject"`
- `reviewer`: Verified operator identifier (`2..120` chars)
- `rationale`: Explicit audit justification (`4..1000` chars)

Already-decided items return `409 Conflict` to prevent silent state mutation.
