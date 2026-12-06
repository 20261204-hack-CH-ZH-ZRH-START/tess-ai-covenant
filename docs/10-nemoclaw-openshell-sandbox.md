# 10 — NemoClaw & NVIDIA OpenShell Sandbox

`openclaw/sandbox/` and `openclaw/policy-presets/` configure the **NemoClaw + NVIDIA OpenShell** isolation profile (`swiss-pharmacy-airgap`).

## Isolation Guarantees

- **Non-Root Execution**: Container runs strictly as UID `65534` / GID `65534` (`nobody:nogroup`) with `no-new-privileges: true` and all Linux capabilities dropped (`cap_drop: [ALL]`).
- **Read-Only Root Filesystem**: `/app` (gateway code, frozen rule-pack metadata, YAML permissions, and workspace manifests) is mounted `ro,nosuid,nodev`.
- **Ephemeral `tmpfs` Scratch**: `/tmp` and `/run/tess-sessions` are RAM-backed `tmpfs` mounts (`rw,noexec,nosuid,size=64m`) that vanish on container stop.
- **Default-Deny External Egress**: `openclaw/sandbox/network-egress.yaml` blocks `0.0.0.0/0` public internet egress. Only internal peer connections to `tess-ai-core:8081` and sovereign inference endpoints (`kev-4b` local ONNX/vLLM and Swiss `apertus-8b`/`70b`) are permitted.
