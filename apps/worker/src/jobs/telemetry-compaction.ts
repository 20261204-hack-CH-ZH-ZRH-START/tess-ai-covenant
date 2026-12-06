import type { TelemetryBus } from '../../../../packages/telemetry-client/src/index.ts';

export function runTelemetryCompactionJob(bus: TelemetryBus): { readonly retainedEvents: number } {
  return { retainedEvents: bus.stats().totalBuffered };
}
