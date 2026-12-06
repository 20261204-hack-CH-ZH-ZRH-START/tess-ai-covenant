# 05 — OpenClaw Workspace Layout

`workspace/` defines the declarative cognitive operating environment for Tess.

## Top-Level Manifests

- `IDENTITY.md`: Declares `Tess — The Trusted Vaccine Navigator`, languages (`DE`, `FR`, `IT`, `EN`, `ES`), and Swiss pharmacy counter role.
- `SOUL.md`: Enforces calm clinical neutrality, zero unprompted vaccine trade names, strict non-diagnosis, and `I don't know` abstention when evidence is outside `D01`–`D05`/`T01`/`KLV`.
- `AGENTS.md`: Index of all 17 specialized agents and their capability tiers.
- `TOOLS.md`: Read-only deterministic counter tools vs. human-gated administrative tools.
- `PROJECT_RULES.md`: Mandatory invariants (3-axis output, dual cantonal citations, RAM-only patient state).
- `MEMORY.md`, `USER.md`, `BOOTSTRAP.md`, `HEARTBEAT.md`, `BOOT.md`: Startup checks, health cadence, and non-PII institutional memory boundaries.

## Subdirectories

- `.project-context/`: Cross-boundary contracts for `ai-core`, `openclaw`, `proto`, and `schemas`.
- `agents/`: 17 `.md` role specifications (`main.md` through `ops.md`).
- `skills/`: `_index.json`, `quarantine/`, `approved/`, 6 engineering skills, plus `swiss-cantonal-compliance` and `booklet-relay-verification`.
- `commands/`, `knowledge/`, `memory/`, `tools/`, `guardrails/`, `sessions/`, `cron/`, `dreaming/`, `outcomes/`, `teams/`, `webhooks/`, `scratch/`.
