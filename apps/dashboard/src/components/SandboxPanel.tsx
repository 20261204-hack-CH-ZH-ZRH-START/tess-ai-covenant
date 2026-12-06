import type { DashboardSandboxSummary } from '../lib/types.ts';
import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface SandboxPanelProps {
  readonly sandbox: DashboardSandboxSummary;
}

export function SandboxPanel(props: SandboxPanelProps): JSX.Element {
  const { sandbox } = props;
  return (
    <BentoCard
      id="sandbox-panel"
      title="NemoClaw / OpenShell Sandbox"
      badgeText={`UID ${sandbox.nonRootUid}`}
      tooltipText="NVIDIA OpenShell + NemoClaw sandboxed runtime enforcing RAM-only patient sessions and non-root execution"
    >
      <ul className={styles.panelList}>
        <li className={styles.panelRow}>
          <span>Runtime Engine</span>
          <code className={styles.monoCode}>{sandbox.runtimeEngine}</code>
        </li>
        <li className={styles.panelRow}>
          <span>Policy Preset</span>
          <span className={styles.pillInfo}>{sandbox.preset}</span>
        </li>
        <li className={styles.panelRow}>
          <span>RAM-Only Patient Sessions</span>
          <span className={sandbox.ramOnlyPatientSessions ? styles.pillOk : styles.pillDanger}>
            {sandbox.ramOnlyPatientSessions ? 'Enforced (FADP Art. 5c)' : 'Violation'}
          </span>
        </li>
      </ul>
    </BentoCard>
  );
}
