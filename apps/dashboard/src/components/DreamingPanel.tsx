import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface DreamingPanelProps {
  readonly proposalsCount: number;
  readonly acceptedCount: number;
  readonly rejectedCount: number;
}

export function DreamingPanel(props: DreamingPanelProps): JSX.Element {
  return (
    <BentoCard
      id="dreaming-panel"
      title="Offline Dreaming Overview"
      badgeText="Zero-PII"
      tooltipText="Offline synthesis of anonymized aggregate metrics into quarantined skill and memory proposals"
    >
      <ul className={styles.panelList}>
        <li className={styles.panelRow}>
          <span>Quarantined Proposals</span>
          <span className={styles.pillWarn}>{String(props.proposalsCount)}</span>
        </li>
        <li className={styles.panelRow}>
          <span>Pharmacist Accepted</span>
          <span className={styles.pillOk}>{String(props.acceptedCount)}</span>
        </li>
        <li className={styles.panelRow}>
          <span>Policy Rejected</span>
          <span className={styles.pillDanger}>{String(props.rejectedCount)}</span>
        </li>
      </ul>
    </BentoCard>
  );
}
