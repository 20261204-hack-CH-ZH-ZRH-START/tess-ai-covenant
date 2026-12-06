# 11 — RAM-Only Patient Session Privacy (Swiss FADP Art. 5c)

Vaccination records and pregnancy/immunodeficiency flags constitute **sensitive personal health data** under **Swiss FADP Art. 5c**.

## Zero-Retention Architecture

- **No Patient Database**: `tess-ai-covenant` stores active consultation counters solely in volatile process memory (`hooks/session-end/index.ts`) and ephemeral `tmpfs` (`/run/tess-sessions`).
- **`workspace/sessions/` Gitignore Guard**: `workspace/sessions/*` is gitignored except `.gitignore` and `README.md`, preventing accidental commits of local scratch state.
- **Explicit Wipe Endpoint**: Calling `POST /v1/gateway/sessions/:id/wipe` at the end of a counter consultation immediately deletes the in-memory session entry and returns HTTP header `Clear-Site-Data: "cache", "storage"` to instruct the browser to drop local state.
- **Automatic TTL Sweep**: `apps/worker` runs `session-ram-sweep` every 60 seconds, evicting any idle consultation older than `NEMOCLAW_SESSION_TTL_SECONDS` (`900` seconds).
