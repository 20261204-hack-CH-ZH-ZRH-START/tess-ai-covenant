import { loadCovenantConfig } from '../../../../packages/config/src/index.ts';
import { startGateway } from '../../../gateway/src/index.ts';
import { printCliResult } from '../utils/output.ts';

export async function runDevCommand(dryRun: boolean = false): Promise<void> {
  const config = loadCovenantConfig();
  if (dryRun) {
    printCliResult('dev', { host: config.openclawHost, port: config.covenantPort, mode: 'dry-run' });
    return;
  }
  await startGateway();
}
