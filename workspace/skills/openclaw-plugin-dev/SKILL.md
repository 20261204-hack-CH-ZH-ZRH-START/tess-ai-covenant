---
name: openclaw-plugin-dev
description: Author zero-bloat Node 22 TypeScript OpenClaw and NemoClaw plugins with Forbid-Wins capability checks.
---

# OpenClaw Plugin Development Skill

1. Define `plugin.json` with explicit `id`, `version`, `category`, and capability scope.
2. Implement pure TypeScript in `index.ts` compatible with Node 22 `--experimental-strip-types`.
3. Never read or persist patient PII or hardcode network endpoints.
