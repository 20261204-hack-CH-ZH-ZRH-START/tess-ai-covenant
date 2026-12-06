import { sweepExpiredRamSessions } from '../../../hooks/index.ts';
import { buildOpenClawManifest } from '../openclaw.config.ts';
import { createGatewayServer } from './gateway.ts';
import { registerGracefulShutdown } from './shutdown.ts';

export async function startGateway(): Promise<void> {
  const runtime = createGatewayServer();
  const manifest = buildOpenClawManifest(runtime.config);
  registerGracefulShutdown(runtime);

  const sweepTimer = setInterval(() => {
    sweepExpiredRamSessions(runtime.config.sessionTtlSeconds);
  }, 60_000);
  sweepTimer.unref();

  await new Promise<void>((resolve, reject) => {
    runtime.server.once('error', reject);
    runtime.server.listen(runtime.config.covenantPort, runtime.config.openclawHost, () => {
      runtime.logger.info('Tess OpenClaw & NemoClaw gateway listening', {
        host: runtime.config.openclawHost,
        port: runtime.config.covenantPort,
        preset: manifest.policyPreset,
        rulePackVersion: manifest.rulePackVersion,
        ramOnlySessions: manifest.ramOnlySessions,
      });
      resolve();
    });
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  startGateway().catch((err: unknown) => {
    process.stderr.write(`Fatal gateway startup error: ${err instanceof Error ? err.message : String(err)}\n`);
    process.exit(1);
  });
}
