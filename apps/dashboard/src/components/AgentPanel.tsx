import type { DashboardAgentItem } from '../lib/types.ts';
import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface AgentPanelProps {
  readonly agents: readonly DashboardAgentItem[];
}

export function AgentPanel(props: AgentPanelProps): JSX.Element {
  return (
    <BentoCard
      id="agent-panel"
      title="OpenClaw Agent Roster"
      badgeText={`${props.agents.length} Agents`}
      tooltipText="17 specialized Swiss pharmacy governance agents operating under Forbid-Wins capability policy"
    >
      <ul className={styles.panelList} aria-label="Active OpenClaw agents">
        {props.agents.map((agent) => (
          <li key={agent.id} className={styles.panelRow}>
            <div>
              <strong>{agent.id}</strong>
              <p className={styles.subtleCaption}>{agent.roleTitle}</p>
            </div>
            <span className={agent.status === 'active' ? styles.pillOk : styles.pillInfo}>
              {agent.cognitiveTier}
            </span>
          </li>
        ))}
      </ul>
    </BentoCard>
  );
}
