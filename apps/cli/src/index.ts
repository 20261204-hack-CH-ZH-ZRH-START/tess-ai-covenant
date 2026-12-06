import { runDevCommand } from './commands/dev.ts';
import { runDoctorCommand } from './commands/doctor.ts';
import { runGatewayCommand } from './commands/gateway.ts';
import { runInstallSkillsCommand } from './commands/install-skills.ts';
import { runPolicyApplyCommand } from './commands/policy-apply.ts';
import { runSandboxLogsCommand } from './commands/sandbox-logs.ts';
import { runSandboxStatusCommand } from './commands/sandbox-status.ts';
import { runSyncProtoCommand } from './commands/sync-proto.ts';
import { runSyncSchemasCommand } from './commands/sync-schemas.ts';
import { runSyncWorkspaceCommand } from './commands/sync-workspace.ts';

export async function runCli(argv: readonly string[]): Promise<void> {
  const command = argv[0] ?? 'doctor';
  switch (command) {
    case 'dev':
      await runDevCommand(argv.includes('--dry-run'));
      return;
    case 'doctor':
      runDoctorCommand();
      return;
    case 'gateway':
      runGatewayCommand();
      return;
    case 'sync-proto':
      runSyncProtoCommand();
      return;
    case 'sync-schemas':
      runSyncSchemasCommand();
      return;
    case 'sync-workspace':
      runSyncWorkspaceCommand();
      return;
    case 'install-skills':
      runInstallSkillsCommand();
      return;
    case 'sandbox-status':
      runSandboxStatusCommand();
      return;
    case 'sandbox-logs':
      runSandboxLogsCommand();
      return;
    case 'policy-apply':
      runPolicyApplyCommand(argv[1]);
      return;
    default:
      throw new Error(`Unknown command "${command}". Supported: dev, doctor, gateway, sync-proto, sync-schemas, sync-workspace, install-skills, sandbox-status, sandbox-logs, policy-apply`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runCli(process.argv.slice(2)).catch((err: unknown) => {
    process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n`);
    process.exit(1);
  });
}
