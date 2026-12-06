import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export type AuthMode = 'optional-local' | 'bearer-required';

export interface CovenantConfig {
  readonly nodeEnv: string;
  readonly logLevel: 'debug' | 'info' | 'warn' | 'error';
  readonly openclawEnvironment: string;
  readonly openclawHost: string;
  readonly covenantPort: number;
  readonly workerPort: number;
  readonly aiCoreUrl: string;
  readonly aiCoreTimeoutMs: number;
  readonly systemOneModel: string;
  readonly systemTwoModel: string;
  readonly rulePackVersion: string;
  readonly defaultEvalDate: string;
  readonly klvEffectiveDate: string;
  readonly defaultCanton: string;
  readonly supportedLocales: readonly string[];
  readonly nemoclawPolicyPreset: string;
  readonly defaultDenyEgress: boolean;
  readonly ramOnlySessions: boolean;
  readonly sessionTtlSeconds: number;
  readonly maxBodyBytes: number;
  readonly authMode: AuthMode;
  readonly gatewayToken: string;
  readonly webhookSecret: string;
  readonly corsAllowedOrigins: readonly string[];
  readonly repoRoot: string;
}

const PACKAGE_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_REPO_ROOT = path.resolve(PACKAGE_DIR, '..', '..', '..');

const DEFAULTS = {
  NODE_ENV: 'development',
  LOG_LEVEL: 'info',
  OPENCLAW_ENVIRONMENT: 'development',
  OPENCLAW_HOST: '127.0.0.1',
  TESS_AI_COVENANT_PORT: '8082',
  TESS_AI_COVENANT_WORKER_PORT: '8089',
  TESS_AI_CORE_URL: 'http://127.0.0.1:8081',
  TESS_AI_CORE_TIMEOUT_MS: '8000',
  TESS_SYSTEM_ONE_MODEL: 'kev-4b',
  TESS_SYSTEM_TWO_MODEL: 'apertus-8b',
  TESS_RULE_PACK_VERSION: '2026-12-02',
  TESS_DEFAULT_EVAL_DATE: '2026-12-05',
  TESS_KLV_EFFECTIVE_DATE: '2027-01-01',
  TESS_DEFAULT_CANTON: 'ZH',
  TESS_SUPPORTED_LOCALES: 'DE,FR,IT,EN,ES',
  NEMOCLAW_POLICY_PRESET: 'swiss-pharmacy-airgap',
  NEMOCLAW_DEFAULT_DENY_EGRESS: 'true',
  NEMOCLAW_RAM_ONLY_SESSIONS: 'true',
  NEMOCLAW_SESSION_TTL_SECONDS: '900',
  NEMOCLAW_MAX_BODY_BYTES: '65536',
  OPENCLAW_AUTH_MODE: 'optional-local',
  OPENCLAW_GATEWAY_TOKEN: 'replace-with-gateway-token',
  OPENCLAW_WEBHOOK_SECRET: 'replace-with-webhook-hmac-secret',
  OPENCLAW_CORS_ALLOWED_ORIGINS: 'http://127.0.0.1:3000,http://localhost:3000',
} as const;

export function loadDotEnvFile(envFilePath: string): void {
  if (!fs.existsSync(envFilePath)) {
    return;
  }
  const content = fs.readFileSync(envFilePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.length === 0 || line.startsWith('#')) {
      continue;
    }
    const separatorIndex = line.indexOf('=');
    if (separatorIndex <= 0) {
      continue;
    }
    const key = line.slice(0, separatorIndex).trim();
    const rawVal = line.slice(separatorIndex + 1).trim();
    const unquoted = rawVal.replace(/^['"]|['"]$/g, '');
    if (process.env[key] === undefined) {
      process.env[key] = unquoted;
    }
  }
}

function parsePositiveInt(raw: string, name: string): number {
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error(`Invalid integer for ${name}: expected non-negative integer`);
  }
  return parsed;
}

function parseBool(raw: string): boolean {
  return raw.trim().toLowerCase() === 'true' || raw.trim() === '1';
}

function parseLogLevel(raw: string): 'debug' | 'info' | 'warn' | 'error' {
  if (raw === 'debug' || raw === 'info' || raw === 'warn' || raw === 'error') {
    return raw;
  }
  return 'info';
}

function parseAuthMode(raw: string): AuthMode {
  return raw === 'bearer-required' ? 'bearer-required' : 'optional-local';
}

export function loadCovenantConfig(
  overrides: Partial<Record<string, string>> = {},
  repoRoot: string = DEFAULT_REPO_ROOT,
): CovenantConfig {
  loadDotEnvFile(path.join(repoRoot, '.env'));
  const read = (key: keyof typeof DEFAULTS): string =>
    overrides[key] ?? process.env[key] ?? DEFAULTS[key];

  return {
    nodeEnv: read('NODE_ENV'),
    logLevel: parseLogLevel(read('LOG_LEVEL')),
    openclawEnvironment: read('OPENCLAW_ENVIRONMENT'),
    openclawHost: read('OPENCLAW_HOST'),
    covenantPort: parsePositiveInt(read('TESS_AI_COVENANT_PORT'), 'TESS_AI_COVENANT_PORT'),
    workerPort: parsePositiveInt(read('TESS_AI_COVENANT_WORKER_PORT'), 'TESS_AI_COVENANT_WORKER_PORT'),
    aiCoreUrl: read('TESS_AI_CORE_URL').replace(/\/+$/, ''),
    aiCoreTimeoutMs: parsePositiveInt(read('TESS_AI_CORE_TIMEOUT_MS'), 'TESS_AI_CORE_TIMEOUT_MS'),
    systemOneModel: read('TESS_SYSTEM_ONE_MODEL'),
    systemTwoModel: read('TESS_SYSTEM_TWO_MODEL'),
    rulePackVersion: read('TESS_RULE_PACK_VERSION'),
    defaultEvalDate: read('TESS_DEFAULT_EVAL_DATE'),
    klvEffectiveDate: read('TESS_KLV_EFFECTIVE_DATE'),
    defaultCanton: read('TESS_DEFAULT_CANTON').toUpperCase(),
    supportedLocales: read('TESS_SUPPORTED_LOCALES').split(',').map((item) => item.trim()).filter(Boolean),
    nemoclawPolicyPreset: read('NEMOCLAW_POLICY_PRESET'),
    defaultDenyEgress: parseBool(read('NEMOCLAW_DEFAULT_DENY_EGRESS')),
    ramOnlySessions: parseBool(read('NEMOCLAW_RAM_ONLY_SESSIONS')),
    sessionTtlSeconds: parsePositiveInt(read('NEMOCLAW_SESSION_TTL_SECONDS'), 'NEMOCLAW_SESSION_TTL_SECONDS'),
    maxBodyBytes: parsePositiveInt(read('NEMOCLAW_MAX_BODY_BYTES'), 'NEMOCLAW_MAX_BODY_BYTES'),
    authMode: parseAuthMode(read('OPENCLAW_AUTH_MODE')),
    gatewayToken: read('OPENCLAW_GATEWAY_TOKEN'),
    webhookSecret: read('OPENCLAW_WEBHOOK_SECRET'),
    corsAllowedOrigins: read('OPENCLAW_CORS_ALLOWED_ORIGINS').split(',').map((item) => item.trim()).filter(Boolean),
    repoRoot,
  };
}
