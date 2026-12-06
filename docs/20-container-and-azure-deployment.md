# 20 — Container Runtime, Apple `container`, and Azure Deployment

## Container Hardening (`Dockerfile`)

- **Base Image**: `ubuntu:24.04` LTS with Node.js 22 LTS.
- **Zero External Runtime Dependencies**: Runs TypeScript directly via `node --experimental-strip-types apps/gateway/src/index.ts` for fast, deterministic builds on Azure Container Registry (`az acr build`).
- **Non-Root User**: Drops privileges to `USER 65534:65534` (`nobody:nogroup`), exposes port `8082`, and configures a native Node HTTP `HEALTHCHECK` against `/healthz`.

## Local Container Execution

- **Docker Compose (Local Development Only)**:
  ```bash
  cp .env.example .env
  docker compose up
  ```
- **Apple `container` CLI (macOS 26+)**:
  ```bash
  container run --rm -p 127.0.0.1:8082:8082 \
    -e OPENCLAW_HOST=0.0.0.0 \
    -e TESS_AI_COVENANT_PORT=8082 \
    --read-only --tmpfs /tmp --tmpfs /run/tess-sessions \
    tess-ai-covenant:dev
  ```

## Cloud Deployment Target (Azure Container Apps)

Remote image builds execute via `az acr build` and deploy to **Azure Container Apps** inside an internal VNet environment paired with `tess-ai-core`, managed identity secret injection (`OPENCLAW_AUTH_MODE=bearer-required`), and NemoClaw / NVIDIA OpenShell runtime policies.
