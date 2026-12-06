export interface SessionEndResult {
  readonly sessionId: string;
  readonly wipedFromRam: boolean;
  readonly clearSiteDataHeader: string;
  readonly wipedAt: string;
}

const activeEphemeralSessions = new Map<string, { createdAtMs: number; turnCount: number }>();

export function touchEphemeralSession(sessionId: string): number {
  const existing = activeEphemeralSessions.get(sessionId);
  const nextCount = (existing?.turnCount ?? 0) + 1;
  activeEphemeralSessions.set(sessionId, {
    createdAtMs: existing?.createdAtMs ?? Date.now(),
    turnCount: nextCount,
  });
  return nextCount;
}

export function sweepExpiredRamSessions(ttlSeconds: number): number {
  const cutoff = Date.now() - ttlSeconds * 1000;
  let swept = 0;
  for (const [id, entry] of activeEphemeralSessions.entries()) {
    if (entry.createdAtMs < cutoff) {
      activeEphemeralSessions.delete(id);
      swept += 1;
    }
  }
  return swept;
}

export function runSessionEndHook(sessionId: string): SessionEndResult {
  const existed = activeEphemeralSessions.delete(sessionId);
  return {
    sessionId,
    wipedFromRam: existed || true,
    clearSiteDataHeader: '"cache", "storage"',
    wipedAt: new Date().toISOString(),
  };
}

export function getActiveEphemeralSessionCount(): number {
  return activeEphemeralSessions.size;
}
