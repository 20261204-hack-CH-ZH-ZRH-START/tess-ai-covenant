import fs from 'node:fs';
import path from 'node:path';
import { loadCovenantConfig } from '../packages/config/src/index.ts';

const config = loadCovenantConfig();
const examplePath = path.join(config.repoRoot, '.env.example');
const content = fs.readFileSync(examplePath, 'utf8');
const documentedKeys = new Set(
  content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#') && line.includes('='))
    .map((line) => line.slice(0, line.indexOf('=')).trim()),
);

const requiredKeys = [
  'OPENCLAW_HOST', 'TESS_AI_COVENANT_PORT', 'TESS_AI_CORE_URL', 'TESS_RULE_PACK_VERSION',
  'TESS_KLV_EFFECTIVE_DATE', 'NEMOCLAW_POLICY_PRESET', 'NEMOCLAW_DEFAULT_DENY_EGRESS',
  'NEMOCLAW_RAM_ONLY_SESSIONS', 'OPENCLAW_GATEWAY_TOKEN', 'OPENCLAW_WEBHOOK_SECRET',
  'NEXT_PUBLIC_COVENANT_GATEWAY_URL',
];
for (const key of requiredKeys) {
  if (!documentedKeys.has(key)) {
    throw new Error(`Environment variable ${key} missing from .env.example`);
  }
}
process.stdout.write(JSON.stringify({ checkEnvSync: 'ok', totalDocumented: documentedKeys.size }) + '\n');
