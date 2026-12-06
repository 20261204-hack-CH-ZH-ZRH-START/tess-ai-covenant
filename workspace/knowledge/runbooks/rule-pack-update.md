# Runbook: Frozen Rule-Pack Update Promotion

1. Stage updated BAG/EKIF or `T01` cantonal pack with SHA-256 digest.
2. Run 208-row cantonal regression suite including the 8 statutory override cantons.
3. Submit approval item (`targetType: "rule_pack_update"`) and obtain pharmacist sign-off via `POST /v1/gateway/approvals/:id`.
