import type { DashboardVerifierCheck } from '../lib/types.ts';
import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface VerificationPanelProps {
  readonly passed: boolean;
  readonly checks: readonly DashboardVerifierCheck[];
}

export function VerificationPanel(props: VerificationPanelProps): JSX.Element {
  return (
    <BentoCard
      id="verification-panel"
      title="VerifierAI Safety Gate"
      badgeText={props.passed ? 'All Passed' : 'Blocked'}
      tooltipText="Mandatory pre-response audit for brand neutrality, non-diagnosis, citation anchor, and cantonal overrides"
    >
      <ul className={styles.panelList}>
        {props.checks.map((check) => (
          <li key={check.checkId} className={styles.panelRow}>
            <div>
              <strong>{check.name}</strong>
              <p className={styles.subtleCaption}>{check.detail}</p>
            </div>
            <span className={check.passed ? styles.pillOk : styles.pillDanger}>
              {check.passed ? 'PASS' : 'FAIL'}
            </span>
          </li>
        ))}
      </ul>
    </BentoCard>
  );
}
