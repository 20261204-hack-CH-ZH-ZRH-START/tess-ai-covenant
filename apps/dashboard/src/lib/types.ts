export interface DashboardAgentItem {
  readonly id: string;
  readonly roleTitle: string;
  readonly cognitiveTier: string;
  readonly status: 'ready' | 'active' | 'standby';
}

export interface DashboardTraceSpan {
  readonly id: string;
  readonly timestamp: string;
  readonly kind: string;
  readonly agentId: string;
  readonly status: 'ok' | 'blocked' | 'escalated' | 'fallback';
  readonly latencyMs: number;
  readonly summary: string;
}

export interface DashboardApprovalItem {
  readonly id: string;
  readonly status: 'pending' | 'approved' | 'rejected';
  readonly targetType: string;
  readonly title: string;
  readonly requestedBy: string;
}

export interface DashboardOutcomeItem {
  readonly id: string;
  readonly state: 'active' | 'completed' | 'accepted' | 'rejected';
  readonly title: string;
  readonly currentValue: string;
}

export interface DashboardVerifierCheck {
  readonly checkId: string;
  readonly name: string;
  readonly passed: boolean;
  readonly detail: string;
}

export interface DashboardSandboxSummary {
  readonly runtimeEngine: string;
  readonly preset: string;
  readonly nonRootUid: number;
  readonly defaultDenyEgress: boolean;
  readonly ramOnlyPatientSessions: boolean;
  readonly allowedInternalPeers: readonly string[];
  readonly blockedExternalEgress: readonly string[];
  readonly filesystemRules: readonly {
    readonly mountPath: string;
    readonly mode: string;
    readonly purpose: string;
  }[];
  readonly inferenceRoutes: readonly {
    readonly tier: string;
    readonly model: string;
    readonly locality: string;
    readonly fallback: string;
  }[];
}
