import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface CronJobsPanelProps {
  readonly jobs: readonly { readonly id: string; readonly schedule: string; readonly lastStatus: string }[];
}

export function CronJobsPanel(props: CronJobsPanelProps): JSX.Element {
  return (
    <BentoCard
      id="cron-jobs-panel"
      title="Governance Cron Schedules"
      badgeText={`${props.jobs.length} Jobs`}
      tooltipText="Scheduled rule-pack SHA-256 integrity checks, secret scans, and ephemeral RAM TTL sweeps"
    >
      <ul className={styles.panelList}>
        {props.jobs.map((job) => (
          <li key={job.id} className={styles.panelRow}>
            <div>
              <strong>{job.id}</strong>
              <p className={styles.monoCode}>{job.schedule}</p>
            </div>
            <span className={styles.pillOk}>{job.lastStatus}</span>
          </li>
        ))}
      </ul>
    </BentoCard>
  );
}
