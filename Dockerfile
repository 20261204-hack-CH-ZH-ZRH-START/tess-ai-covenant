# syntax=docker/dockerfile:1.7
# ==============================================================================
# Tess AI Covenant — Sandboxed OpenClaw & NemoClaw Governance Gateway
# Base: Ubuntu 24.04 LTS + Node.js 22 LTS | Non-root USER 65534:65534 | Port 8082
# Zero-external-bloat runtime executing pure TypeScript via Node 22 strip-types.
# ==============================================================================

FROM ubuntu:24.04

ENV DEBIAN_FRONTEND=noninteractive \
    NODE_ENV=production \
    OPENCLAW_HOST=0.0.0.0 \
    TESS_AI_COVENANT_PORT=8082

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
       ca-certificates \
       curl \
       gnupg \
    && mkdir -p /etc/apt/keyrings \
    && curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key \
       | gpg --dearmor -o /etc/apt/keyrings/nodesource.gpg \
    && echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_22.x nodistro main" \
       > /etc/apt/sources.list.d/nodesource.list \
    && apt-get update \
    && apt-get install -y --no-install-recommends nodejs \
    && apt-get purge -y --auto-remove gnupg \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY --chown=65534:65534 package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.json ./
COPY --chown=65534:65534 apps/gateway ./apps/gateway
COPY --chown=65534:65534 apps/cli ./apps/cli
COPY --chown=65534:65534 apps/worker ./apps/worker
COPY --chown=65534:65534 packages ./packages
COPY --chown=65534:65534 workspace ./workspace
COPY --chown=65534:65534 openclaw ./openclaw
COPY --chown=65534:65534 plugins ./plugins
COPY --chown=65534:65534 hooks ./hooks
COPY --chown=65534:65534 permissions ./permissions
COPY --chown=65534:65534 approvals ./approvals
COPY --chown=65534:65534 telemetry ./telemetry
COPY --chown=65534:65534 scripts ./scripts

RUN node --experimental-strip-types scripts/secret-scan.ts

USER 65534:65534

EXPOSE 8082

HEALTHCHECK --interval=10s --timeout=5s --start-period=15s --retries=5 \
  CMD ["curl", "-fsS", "http://127.0.0.1:8082/healthz"]

CMD ["node", "--experimental-strip-types", "apps/gateway/src/index.ts"]
