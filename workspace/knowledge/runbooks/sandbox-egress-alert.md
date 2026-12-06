# Runbook: NemoClaw Egress Policy Violation Alert

1. Inspect `sandbox.audit` event in `/v1/gateway/events`.
2. Confirm `default-deny` egress blocked the outbound socket.
3. Quarantine offending skill or webhook channel and rotate credentials if any token was touched.
