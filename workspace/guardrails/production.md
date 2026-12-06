# Guardrail: Production Sandbox Posture

1. Run as non-root `USER 65534:65534` on Ubuntu 24.04 LTS with `read_only: true` rootfs and `cap_drop: [ALL]`.
2. Mount `/app/workspace/sessions` as ephemeral `tmpfs` (`noexec,nosuid`) and return `Cache-Control: no-store` on every response.
