import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface WebhookOutboxPanelProps {
  readonly items: readonly {
    readonly id: string;
    readonly channel: string;
    readonly target: string;
    readonly status: 'queued' | 'dispatched' | 'blocked_egress';
  }[];
}

export function WebhookOutboxPanel(props: WebhookOutboxPanelProps): JSX.Element {
  return (
    <BentoCard
      id="webhook-outbox-panel"
      title="Webhook Outbox"
      badgeText={`${props.items.length} Events`}
      tooltipText="Internal outbox restricted by NemoClaw default-deny external egress policy"
    >
      <ul className={styles.panelList}>
        {props.items.map((item) => (
          <li key={item.id} className={styles.panelRow}>
            <div>
              <strong>{item.channel}</strong>
              <p className={styles.monoCode}>{item.target}</p>
            </div>
            <span className={item.status === 'blocked_egress' ? styles.pillDanger : styles.pillOk}>
              {item.status}
            </span>
          </li>
        ))}
      </ul>
    </BentoCard>
  );
}
