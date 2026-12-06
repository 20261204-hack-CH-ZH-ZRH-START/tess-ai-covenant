# BOOT — Fast Startup Checklist

1. Validate `.env` / environment variables through `loadCovenantConfig()`.
2. Confirm `OPENCLAW_HOST` (`127.0.0.1` local dev, `0.0.0.0` container) and `TESS_AI_COVENANT_PORT` (`8082`).
3. Hydrate pending/approved/rejected governance records from `approvals/`.
4. Start HTTP + SSE + WebSocket listener and register `SIGINT`/`SIGTERM` graceful RAM-wipe shutdown handler.
