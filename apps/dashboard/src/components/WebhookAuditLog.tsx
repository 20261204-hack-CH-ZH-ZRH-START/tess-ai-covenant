import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface WebhookAuditLogProps {
  readonly entries: readonly {
    readonly id: string;
    readonly timestamp: string;
    readonly channel: string;
    readonly piiScrubbed: boolean;
  }[];
}

export function WebhookAuditLog(props: WebhookAuditLogProps): JSX.Element {
  return (
    <BentoCard
      id="webhook-audit-log"
      title="Webhook Audit Log"
      badgeText="Zero-PII"
      tooltipText="Immutable cryptographic digest log verifying zero patient fields in internal notifications"
    >
      <ul className={styles.panelList}>
        {props.entries.map((entry) => (
          <li key={entry.id} className={styles.panelRow}>
            <div>
              <strong>{entry.channel}</strong>
              <p className={styles.monoCode}>{entry.timestamp}</p>
            </div>
            <span className={entry.piiScrubbed ? styles.pillOk : styles.pillDanger}>
              {entry.piiScrubbed ? 'PII Scrubbed' : 'Rejected'}
            </span>
          </li>
        ))}
      </ul>
    </BentoCard>
  );
}
