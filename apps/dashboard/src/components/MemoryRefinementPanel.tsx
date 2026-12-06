import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface MemoryRefinementPanelProps {
  readonly refinements: readonly { readonly id: string; readonly title: string; readonly status: string }[];
}

export function MemoryRefinementPanel(props: MemoryRefinementPanelProps): JSX.Element {
  return (
    <BentoCard
      id="memory-refinement-panel"
      title="Memory Refinements"
      badgeText="Curated"
      tooltipText="Candidate institutional memory consolidations verified free of patient encounter data"
    >
      <ul className={styles.panelList}>
        {props.refinements.map((item) => (
          <li key={item.id} className={styles.panelRow}>
            <span>{item.title}</span>
            <span className={styles.pillOk}>{item.status}</span>
          </li>
        ))}
      </ul>
    </BentoCard>
  );
}
