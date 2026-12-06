import fs from 'node:fs';
import path from 'node:path';
import type { ApprovalDecisionInput, ApprovalTargetType } from '../../../packages/schema-client/src/index.ts';

export interface ApprovalRecord {
  readonly id: string;
  readonly status: 'pending' | 'approved' | 'rejected';
  readonly targetType: ApprovalTargetType;
  readonly title: string;
  readonly requestedBy: string;
  readonly summary?: string;
  readonly reviewer?: string;
  readonly rationale?: string;
  readonly createdAt: string;
  readonly decidedAt?: string;
}

function readJsonFolder(dirPath: string): ApprovalRecord[] {
  if (!fs.existsSync(dirPath)) {
    return [];
  }
  return fs
    .readdirSync(dirPath)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((file) => JSON.parse(fs.readFileSync(path.join(dirPath, file), 'utf8')) as ApprovalRecord);
}

export class ApprovalStore {
  private readonly records = new Map<string, ApprovalRecord>();
  private readonly policyFiles: readonly string[];

  public constructor(repoRoot: string) {
    const baseDir = path.join(repoRoot, 'approvals');
    for (const folder of ['pending', 'approved', 'rejected'] as const) {
      for (const item of readJsonFolder(path.join(baseDir, folder))) {
        this.records.set(item.id, item);
      }
    }
    const polDir = path.join(baseDir, 'policies');
    this.policyFiles = fs.existsSync(polDir)
      ? fs.readdirSync(polDir).filter((f) => f.endsWith('.yaml')).sort()
      : [];
  }

  public snapshot(): {
    readonly pending: readonly ApprovalRecord[];
    readonly approved: readonly ApprovalRecord[];
    readonly rejected: readonly ApprovalRecord[];
    readonly policies: readonly string[];
  } {
    const all = [...this.records.values()];
    return {
      pending: all.filter((r) => r.status === 'pending'),
      approved: all.filter((r) => r.status === 'approved'),
      rejected: all.filter((r) => r.status === 'rejected'),
      policies: this.policyFiles,
    };
  }

  public decide(id: string, input: ApprovalDecisionInput): {
    readonly status: 'updated' | 'not_found' | 'conflict';
    readonly record?: ApprovalRecord;
  } {
    const existing = this.records.get(id);
    if (!existing) {
      return { status: 'not_found' };
    }
    if (existing.status !== 'pending') {
      return { status: 'conflict', record: existing };
    }
    const nextStatus = input.decision === 'approve' ? 'approved' : 'rejected';
    const updated: ApprovalRecord = {
      ...existing,
      targetType: input.targetType ?? existing.targetType,
      status: nextStatus,
      reviewer: input.reviewer,
      rationale: input.rationale,
      decidedAt: new Date().toISOString(),
    };
    this.records.set(id, updated);
    return { status: 'updated', record: updated };
  }
}
