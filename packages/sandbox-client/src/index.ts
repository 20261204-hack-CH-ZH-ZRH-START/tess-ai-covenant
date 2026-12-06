import fs from 'node:fs';
import path from 'node:path';

export interface SandboxPolicySummary {
  readonly runtimeEngine: 'nvidia-openshell-nemoclaw';
  readonly preset: string;
  readonly nonRootUid: number;
  readonly nonRootGid: number;
  readonly defaultDenyEgress: boolean;
  readonly ramOnlyPatientSessions: boolean;
  readonly sessionMountMode: 'tmpfs-ephemeral';
  readonly rulePackMountMode: 'read-only';
  readonly allowedInternalPeers: readonly string[];
  readonly blockedExternalEgress: readonly string[];
  readonly filesystemRules: readonly {
    readonly mountPath: string;
    readonly mode: 'ro' | 'tmpfs-rw' | 'deny';
    readonly purpose: string;
  }[];
  readonly inferenceRoutes: readonly {
    readonly tier: string;
    readonly model: string;
    readonly locality: 'self-hosted-sovereign';
    readonly fallback: string;
  }[];
  readonly policyFilesLoaded: readonly string[];
}

export function loadSandboxPolicySummary(params: {
  readonly repoRoot: string;
  readonly preset: string;
  readonly defaultDenyEgress: boolean;
  readonly ramOnlySessions: boolean;
  readonly aiCoreUrl: string;
  readonly systemOneModel: string;
  readonly systemTwoModel: string;
}): SandboxPolicySummary {
  const sandboxDir = path.join(params.repoRoot, 'openclaw', 'sandbox');
  const policyFilesLoaded = fs.existsSync(sandboxDir)
    ? fs.readdirSync(sandboxDir).filter((file) => file.endsWith('.yaml')).sort()
    : [];

  return {
    runtimeEngine: 'nvidia-openshell-nemoclaw',
    preset: params.preset,
    nonRootUid: 65534,
    nonRootGid: 65534,
    defaultDenyEgress: params.defaultDenyEgress,
    ramOnlyPatientSessions: params.ramOnlySessions,
    sessionMountMode: 'tmpfs-ephemeral',
    rulePackMountMode: 'read-only',
    allowedInternalPeers: [params.aiCoreUrl, 'loopback-127.0.0.1'],
    blockedExternalEgress: [
      '0.0.0.0/0 (default-deny internet egress)',
      'cloud-ocr-uploads',
      'third-party-analytics',
      'unapproved-webhooks',
    ],
    filesystemRules: [
      { mountPath: '/app/openclaw', mode: 'ro', purpose: 'Immutable OpenClaw & NemoClaw policy manifests' },
      { mountPath: '/app/workspace/knowledge', mode: 'ro', purpose: 'Frozen 2026-12-02 Swiss BAG/EKIF/T01 reference knowledge' },
      { mountPath: '/app/workspace/sessions', mode: 'tmpfs-rw', purpose: 'Zero-retention RAM-only patient encounter state' },
      { mountPath: '/etc/shadow', mode: 'deny', purpose: 'Host credential isolation' },
    ],
    inferenceRoutes: [
      { tier: 'System-One Fast Rubric', model: params.systemOneModel, locality: 'self-hosted-sovereign', fallback: 'deterministic-zen-t01' },
      { tier: 'Deterministic Rule Core', model: 'gorules-zen-t01-pack-2026-12-02', locality: 'self-hosted-sovereign', fallback: 'fail-closed-verify-source' },
      { tier: 'System-Two Deliberation', model: params.systemTwoModel, locality: 'self-hosted-sovereign', fallback: 'apertus-70b-escalation' },
    ],
    policyFilesLoaded,
  };
}
