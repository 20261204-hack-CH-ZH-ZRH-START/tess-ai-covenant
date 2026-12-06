import fs from 'node:fs';
import path from 'node:path';
import { loadCovenantConfig } from '../packages/config/src/index.ts';

const SECRET_REGEXES: readonly { readonly name: string; readonly regex: RegExp }[] = [
  { name: 'private_key_pem', regex: /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'openai_or_sk_token', regex: /\bsk-[A-Za-z0-9]{20,}\b/ },
  { name: 'github_pat', regex: /\bghp_[A-Za-z0-9]{30,}\b/ },
  { name: 'aws_access_key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
];

const IGNORED_DIRS = new Set(['.git', 'node_modules', 'dist', '.next', 'coverage']);

function walkFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name) || entry.name.startsWith('.env') && entry.name !== '.env.example') {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, acc);
    } else if (entry.isFile()) {
      acc.push(full);
    }
  }
  return acc;
}

const { repoRoot } = loadCovenantConfig();
const files = walkFiles(repoRoot);
const findings: string[] = [];

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  for (const rule of SECRET_REGEXES) {
    if (rule.regex.test(content)) {
      findings.push(`${path.relative(repoRoot, file)}: ${rule.name}`);
    }
  }
}

if (findings.length > 0) {
  process.stderr.write(`Secret scan failed:\n${findings.join('\n')}\n`);
  process.exit(1);
}
process.stdout.write(JSON.stringify({ secretScan: 'ok', filesScanned: files.length }) + '\n');
