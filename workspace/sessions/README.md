# Ephemeral OpenClaw Sessions (`tmpfs` RAM-Only)

In container and sandboxed deployments (`docker-compose.yml`, Apple `container`, and Azure Container Apps with NVIDIA OpenShell), `/app/workspace/sessions` is mounted as an ephemeral RAM-backed `tmpfs` volume (`rw,noexec,nosuid,size=64m`).

**Zero-Retention Guarantee**:
- Active pharmacy counter sessions live in memory only (`TTL <= 900s`) and are immediately purged on `/wipe` or pharmacist session reset.
- No patient transcripts, dates of birth, or booklet crops are ever committed to Git or written to disk.
