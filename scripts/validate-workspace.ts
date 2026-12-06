import fs from 'node:fs';
import path from 'node:path';
import { loadCovenantConfig } from '../packages/config/src/index.ts';
import { discoverPlugins, discoverWorkspaceAgents } from '../packages/openclaw-bridge/src/index.ts';

const config = loadCovenantConfig();
const requiredWorkspaceFiles = [
  'AGENTS.md', 'SOUL.md', 'TOOLS.md', 'BOOTSTRAP.md', 'IDENTITY.md',
  'USER.md', 'MEMORY.md', 'PROJECT_RULES.md', 'HEARTBEAT.md', 'BOOT.md',
];
for (const file of requiredWorkspaceFiles) {
  const full = path.join(config.repoRoot, 'workspace', file);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing required workspace file: workspace/${file}`);
  }
}
const agents = discoverWorkspaceAgents(config.repoRoot);
const plugins = discoverPlugins(config.repoRoot);
if (agents.length !== 17) {
  throw new Error(`Expected 17 workspace agents, found ${agents.length}`);
}
if (plugins.length !== 17) {
  throw new Error(`Expected 17 OpenClaw plugins, found ${plugins.length}`);
}
process.stdout.write(JSON.stringify({ validateWorkspace: 'ok', agents: agents.length, plugins: plugins.length }) + '\n');
