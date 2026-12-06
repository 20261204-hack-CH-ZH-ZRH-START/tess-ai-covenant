import { loadCovenantConfig } from '../packages/config/src/index.ts';

const config = loadCovenantConfig();
const targetHost = config.openclawHost === '0.0.0.0' ? '127.0.0.1' : config.openclawHost;
const response = await fetch(`http://${targetHost}:${config.covenantPort}/healthz`, {
  signal: AbortSignal.timeout(3000),
});
if (!response.ok) {
  process.exit(1);
}
const body = (await response.json()) as Record<string, unknown>;
process.stdout.write(`${JSON.stringify(body)}\n`);
