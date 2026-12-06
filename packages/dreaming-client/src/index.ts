import fs from 'node:fs';
import path from 'node:path';

export interface DreamProposal {
  readonly id: string;
  readonly status: 'proposals' | 'accepted' | 'rejected';
  readonly kind: 'skill-refinement' | 'memory-consolidation';
  readonly title: string;
  readonly piiScrubbed: true;
  readonly requiresHumanApproval: true;
}

function loadDreamFolder(repoRoot: string, status: DreamProposal['status']): DreamProposal[] {
  const dir = path.join(repoRoot, 'workspace', 'dreaming', status);
  if (!fs.existsSync(dir)) {
    return [];
  }
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((file) => {
      const content = fs.readFileSync(path.join(dir, file), 'utf8');
      const heading = content.split(/\r?\n/).find((line) => line.startsWith('# '));
      return {
        id: file.replace(/\.md$/, ''),
        status,
        kind: file.includes('interval') ? 'memory-consolidation' : 'skill-refinement',
        title: heading ? heading.replace(/^#\s+/, '').trim() : file,
        piiScrubbed: true,
        requiresHumanApproval: true,
      };
    });
}

export function loadDreamingSnapshot(repoRoot: string): {
  readonly proposals: readonly DreamProposal[];
  readonly accepted: readonly DreamProposal[];
  readonly rejected: readonly DreamProposal[];
} {
  return {
    proposals: loadDreamFolder(repoRoot, 'proposals'),
    accepted: loadDreamFolder(repoRoot, 'accepted'),
    rejected: loadDreamFolder(repoRoot, 'rejected'),
  };
}
