import { loadCovenantConfig } from '../../../packages/config/src/index.ts';
import type { CovenantConfig } from '../../../packages/config/src/index.ts';

export type { CovenantConfig };

export function getGatewayConfig(overrides?: Partial<Record<string, string>>): CovenantConfig {
  return loadCovenantConfig(overrides);
}
