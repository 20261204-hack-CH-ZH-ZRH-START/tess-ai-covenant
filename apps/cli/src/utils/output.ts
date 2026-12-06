import { redactValue } from '../../../../packages/logger/src/index.ts';

export function printCliResult(command: string, payload: Record<string, unknown>): void {
  const safe = redactValue({ command, ok: true, ...payload });
  process.stdout.write(`${JSON.stringify(safe, null, 2)}\n`);
}
