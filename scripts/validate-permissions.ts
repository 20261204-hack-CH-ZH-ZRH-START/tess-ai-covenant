import { loadCovenantConfig } from '../packages/config/src/index.ts';
import { evaluateToolCapability, listPermissionFiles } from '../packages/policy-client/src/index.ts';

const config = loadCovenantConfig();
const files = listPermissionFiles(config.repoRoot);
const required = ['allow.yaml', 'deny.yaml', 'ask.yaml', 'channels.yaml', 'agents.yaml'];
for (const reqFile of required) {
  if (!files.includes(reqFile)) {
    throw new Error(`Missing permission manifest: permissions/${reqFile}`);
  }
}
if (evaluateToolCapability('main', 'shell.exec_arbitrary').effect !== 'deny') {
  throw new Error('Forbid-Wins invariant violated on shell.exec_arbitrary');
}
if (evaluateToolCapability('main', 'rule_pack.promote').effect !== 'ask') {
  throw new Error('Human-approval invariant violated on rule_pack.promote');
}
process.stdout.write(JSON.stringify({ validatePermissions: 'ok', files }) + '\n');
