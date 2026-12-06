import { getActiveEphemeralSessionCount } from '../../hooks/session-end/index.ts';

export interface SandboxHealthReport {
  readonly healthy: boolean;
  readonly defaultDenyEgress: boolean;
  readonly ramOnlySessions: boolean;
  readonly activeEphemeralSessions: number;
  readonly checkedAt: string;
}

export function probeSandboxHealth(params: {
  readonly defaultDenyEgress: boolean;
  readonly ramOnlySessions: boolean;
}): SandboxHealthReport {
  return {
    healthy: params.defaultDenyEgress && params.ramOnlySessions,
    defaultDenyEgress: params.defaultDenyEgress,
    ramOnlySessions: params.ramOnlySessions,
    activeEphemeralSessions: getActiveEphemeralSessionCount(),
    checkedAt: new Date().toISOString(),
  };
}

export const sandboxHealthPlugin = {
  id: 'sandbox-health',
  version: '1.0.0',
  category: 'sandbox',
  probe: probeSandboxHealth,
};
