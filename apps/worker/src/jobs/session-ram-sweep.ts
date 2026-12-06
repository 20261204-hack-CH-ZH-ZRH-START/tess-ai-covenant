import { sweepExpiredRamSessions } from '../../../../hooks/index.ts';

export function runSessionRamSweepJob(ttlSeconds: number): { readonly sweptCount: number } {
  return { sweptCount: sweepExpiredRamSessions(ttlSeconds) };
}
