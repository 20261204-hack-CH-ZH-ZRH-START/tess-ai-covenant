import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface ThinkingPanelProps {
  readonly systemOneModel: string;
  readonly systemTwoModel: string;
  readonly conformalAlpha: number;
  readonly abstained: boolean;
}

export function ThinkingPanel(props: ThinkingPanelProps): JSX.Element {
  return (
    <BentoCard
      id="thinking-panel"
      title="System-One & System-Two Deliberation"
      badgeText={`alpha=${props.conformalAlpha}`}
      tooltipText="Single-pass Kev-4B conformal prediction set routing with Swiss Apertus-8B/70B escalation"
    >
      <ul className={styles.panelList}>
        <li className={styles.panelRow}>
          <span>Fast Calibrated Tier</span>
          <code className={styles.monoCode}>{props.systemOneModel}</code>
        </li>
        <li className={styles.panelRow}>
          <span>Sovereign Escalation Tier</span>
          <code className={styles.monoCode}>{props.systemTwoModel}</code>
        </li>
        <li className={styles.panelRow}>
          <span>Conformal Abstention State</span>
          <span className={props.abstained ? styles.pillWarn : styles.pillOk}>
            {props.abstained ? 'Escalated to Apertus' : 'Single-Class Calibrated'}
          </span>
        </li>
      </ul>
    </BentoCard>
  );
}
