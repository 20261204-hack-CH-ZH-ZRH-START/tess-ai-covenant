# HEARTBEAT — Runtime Liveness & Drift Checks

- **Every 10s**: Gateway `/healthz` verifies event-loop responsiveness, `tmpfs` session mount status, and NemoClaw `default-deny` egress posture.
- **Every 60s**: Worker sweeps expired ephemeral session keys (`TTL <= 900s`) in RAM.
- **Every 15m**: Verifies frozen `2026-12-02` rule-pack SHA-256 integrity and System-One calibration metrics.
