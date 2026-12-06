import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface OutcomeEvidenceProps {
  readonly packVersion: string;
  readonly cantonsEvaluated: number;
  readonly totalRows: number;
  readonly overrideCantons: readonly string[];
}

export function OutcomeEvidence(props: OutcomeEvidenceProps): JSX.Element {
  return (
    <BentoCard
      id="outcome-evidence"
      title="Deterministic Matrix Evidence"
      badgeText={`${props.totalRows} Rows`}
      tooltipText="Audit proof across 26 Swiss cantons x 8 vaccine families with 0% LLM participation in rules"
    >
      <ul className={styles.panelList}>
        <li className={styles.panelRow}>
          <span>Frozen Rule Pack</span>
          <code className={styles.monoCode}>{props.packVersion}</code>
        </li>
        <li className={styles.panelRow}>
          <span>Cantons Verified</span>
          <span className={styles.pillOk}>{`${props.cantonsEvaluated} / 26`}</span>
        </li>
        <li className={styles.panelRow}>
          <span>Dual-Cited Override Cantons</span>
          <code className={styles.monoCode}>{props.overrideCantons.join(', ')}</code>
        </li>
      </ul>
    </BentoCard>
  );
}
