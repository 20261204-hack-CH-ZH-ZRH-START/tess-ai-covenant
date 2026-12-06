import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface WebhookApprovalPromptProps {
  readonly pendingWebhooks: readonly {
    readonly id: string;
    readonly destination: string;
    readonly payloadDigest: string;
  }[];
  readonly onApproveWebhook?: (id: string) => void;
}

export function WebhookApprovalPrompt(props: WebhookApprovalPromptProps): JSX.Element {
  return (
    <BentoCard
      id="webhook-approval-prompt"
      title="Webhook Egress Gate"
      badgeText={`${props.pendingWebhooks.length} Held`}
      tooltipText="Explicit operator confirmation required before any non-loopback notification leaves the governance boundary"
    >
      <ul className={styles.panelList}>
        {props.pendingWebhooks.map((hook) => (
          <li key={hook.id} className={styles.panelRow}>
            <div>
              <strong>{hook.destination}</strong>
              <p className={styles.monoCode}>{hook.payloadDigest}</p>
            </div>
            <button
              type="button"
              className={styles.ghostButton}
              aria-label={`Authorize internal webhook ${hook.id}`}
              onClick={() => props.onApproveWebhook?.(hook.id)}
            >
              Authorize Internal
            </button>
          </li>
        ))}
      </ul>
    </BentoCard>
  );
}
