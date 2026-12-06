# Cron: Repository & Sandbox Health Check (`*/15 * * * *`)

Verifies `/healthz` across gateway and worker, confirms `tmpfs` RAM session TTL sweeps (`<= 900s`), and runs `scripts/secret-scan.ts` + `scripts/validate-sandbox-policy.ts`.
