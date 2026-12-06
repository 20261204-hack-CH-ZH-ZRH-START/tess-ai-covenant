# Guardrail: Secrets Protection

1. `.env` and all key/certificate files are gitignored and excluded from container images.
2. `packages/logger` and `hooks/pre-response` redact `password`, `token`, `authorization`, `api_key`, `secret`, `cookie`, and Bearer/JWT strings automatically.
