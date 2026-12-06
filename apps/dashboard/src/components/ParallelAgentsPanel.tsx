import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface ParallelAgentsPanelProps {
  readonly maxParallelBranches: number;
  readonly activeBranches: readonly {
    readonly branchId: string;
    readonly agentId: string;
    readonly axis: string;
    readonly latencyMs: number;
  }[];
}

export function ParallelAgentsPanel(props: ParallelAgentsPanelProps): JSX.Element {
  return (
    <BentoCard
      id="parallel-agents-panel"
      title="Parallel 3-Axis Execution"
      badgeText={`Max ${props.maxParallelBranches}`}
      tooltipText="Concurrent Clinical (BAG EKIF), Cantonal Scope (T01), and Reimbursement (KLV Art. 12a) branches"
    >
      <ul className={styles.panelList}>
        {props.activeBranches.map((branch) => (
          <li key={branch.branchId} className={styles.panelRow}>
            <div>
              <strong>{branch.axis}</strong>
              <p className={styles.monoCode}>{branch.agentId}</p>
            </div>
            <span className={styles.pillOk}>{`${branch.latencyMs}ms`}</span>
          </li>
        ))}
      </ul>
    </BentoCard>
  );
}
