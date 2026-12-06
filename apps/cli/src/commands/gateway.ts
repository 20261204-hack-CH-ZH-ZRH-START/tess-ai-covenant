import { loadCovenantConfig } from '../../../../packages/config/src/index.ts';
import { buildOpenClawManifest } from '../../../gateway/openclaw.config.ts';
import { printCliResult } from '../utils/output.ts';

export function runGatewayCommand(): void {
  const config = loadCovenantConfig();
  const manifest = buildOpenClawManifest(config);
  printCliResult('gateway', { manifest });
}
