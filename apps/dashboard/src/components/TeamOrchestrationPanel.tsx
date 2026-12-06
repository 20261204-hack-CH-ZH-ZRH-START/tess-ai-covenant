import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface TeamOrchestrationPanelProps {
  readonly teams: readonly {
    readonly id: string;
    readonly leadAgent: string;
    readonly members: readonly string[];
  }[];
}

export function TeamOrchestrationPanel(props: TeamOrchestrationPanelProps): JSX.Element {
  return (
    <BentoCard
      id="team-orchestration-panel"
      title="Team Orchestration"
      badgeText={`${props.teams.length} Teams`}
      tooltipText="Multi-agent Swiss pharmacy governance squads coordinated by manager and verifier leads"
    >
      <ul className={styles.panelList}>
        {props.teams.map((team) => (
          <li key={team.id} className={styles.panelRow}>
            <div>
              <strong>{team.id}</strong>
              <p className={styles.subtleCaption}>{team.members.join(', ')}</p>
            </div>
            <code className={styles.monoCode}>{`lead:${team.leadAgent}`}</code>
          </li>
        ))}
      </ul>
    </BentoCard>
  );
}
