import { sweepExpiredRamSessions } from '../../../hooks/index.ts';
import type { GatewayRuntime } from './gateway.ts';

export function registerGracefulShutdown(runtime: GatewayRuntime): void {
  let shuttingDown = false;

  const shutdown = async (signal: string): Promise<void> => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    const purged = sweepExpiredRamSessions(0);
    runtime.logger.info('Shutting down OpenClaw gateway and purging RAM sessions', {
      signal,
      purgedSessions: purged,
    });
    await runtime.close();
    process.exit(0);
  };

  process.on('SIGINT', () => {
    void shutdown('SIGINT');
  });
  process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
}
