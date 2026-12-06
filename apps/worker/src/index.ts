import http from 'node:http';
import { loadCovenantConfig } from '../../../packages/config/src/index.ts';
import { createLogger } from '../../../packages/logger/src/index.ts';
import { GovernanceJobQueue } from './queues/governance-queue.ts';
import { runSchedulerTick } from './schedulers/cron-scheduler.ts';

export async function startWorker(): Promise<http.Server> {
  const config = loadCovenantConfig();
  const logger = createLogger('worker', config.logLevel);
  const queue = new GovernanceJobQueue();
  let lastTick = runSchedulerTick({
    queue,
    repoRoot: config.repoRoot,
    rulePackVersion: config.rulePackVersion,
    sessionTtlSeconds: config.sessionTtlSeconds,
  });

  const interval = setInterval(() => {
    lastTick = runSchedulerTick({
      queue,
      repoRoot: config.repoRoot,
      rulePackVersion: config.rulePackVersion,
      sessionTtlSeconds: config.sessionTtlSeconds,
    });
  }, 60_000);
  interval.unref();

  const server = http.createServer((req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'GET' && req.url === '/healthz') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ status: 'ok', service: 'tess-ai-covenant-worker', lastTick }));
      return;
    }
    res.writeHead(404, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Not found' }));
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(config.workerPort, config.openclawHost, () => {
      logger.info('Tess Covenant worker running', { host: config.openclawHost, port: config.workerPort });
      resolve();
    });
  });
  return server;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  startWorker().catch((err: unknown) => {
    process.stderr.write(`Worker startup failed: ${err instanceof Error ? err.message : String(err)}\n`);
    process.exit(1);
  });
}
