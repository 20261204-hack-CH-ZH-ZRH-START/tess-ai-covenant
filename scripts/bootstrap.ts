import fs from 'node:fs';
import path from 'node:path';
import { loadCovenantConfig } from '../packages/config/src/index.ts';

const config = loadCovenantConfig();
const envExample = path.join(config.repoRoot, '.env.example');
const envTarget = path.join(config.repoRoot, '.env');
if (!fs.existsSync(envTarget) && fs.existsSync(envExample)) {
  fs.copyFileSync(envExample, envTarget);
}
process.stdout.write(JSON.stringify({ bootstrap: 'ok', rulePackVersion: config.rulePackVersion }) + '\n');
