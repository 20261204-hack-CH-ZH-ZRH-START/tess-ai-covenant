import type { DashboardOutcomeItem } from '../lib/types.ts';
import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface OutcomesBoardProps {
  readonly medianCounterTurnSeconds: number;
  readonly items: readonly DashboardOutcomeItem[];
}

export function OutcomesBoard(props: OutcomesBoardProps): JSX.Element {
  return (
    <BentoCard
      id="outcomes-board"
      title="Counter Outcomes Board"
      badgeText={`${props.medianCounterTurnSeconds}s Median`}
      tooltipText="Tracks <30s pharmacy counter SLA, 8 vaccine families, and KLV Art. 12a 2027-01-01 parity"
    >
      <ul className={styles.panelList}>
        {props.items.map((item) => (
          <li key={item.id} className={styles.panelRow}>
            <span>{item.title}</span>
            <span className={item.state === 'rejected' ? styles.pillDanger : styles.pillOk}>
              {item.state}
            </span>
          </li>
        ))}
      </ul>
    </BentoCard>
  );
}
