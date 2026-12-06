import { TelemetryBus } from '../../packages/telemetry-client/src/index.ts';

export const telemetryExporterPlugin = {
  id: 'telemetry-exporter',
  version: '1.0.0',
  category: 'observability',
  createBus: (maxEvents?: number) => new TelemetryBus(maxEvents),
};
