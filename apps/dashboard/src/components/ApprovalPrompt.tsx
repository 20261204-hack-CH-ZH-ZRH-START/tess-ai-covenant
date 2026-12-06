import type { DashboardApprovalItem } from '../lib/types.ts';
import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface ApprovalPromptProps {
  readonly pendingItems: readonly DashboardApprovalItem[];
  readonly onDecide?: (id: string, decision: 'approve' | 'reject') => void;
}

export function ApprovalPrompt(props: ApprovalPromptProps): JSX.Element {
  return (
    <BentoCard
      id="approval-prompt"
      title="Human-in-the-Loop Approvals"
      badgeText={`${props.pendingItems.length} Pending`}
      tooltipText="Mandatory licensed pharmacist sign-off for rule-pack updates, learned skills, and booklet overrides"
    >
      <ul className={styles.panelList}>
        {props.pendingItems.map((item) => (
          <li key={item.id} className={styles.panelRow}>
            <div>
              <strong>{item.title}</strong>
              <p className={styles.subtleCaption}>{`${item.targetType} · by ${item.requestedBy}`}</p>
              <div className={styles.actionRow}>
                <button
                  type="button"
                  className={styles.mintButton}
                  aria-label={`Approve ${item.id}`}
                  onClick={() => props.onDecide?.(item.id, 'approve')}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className={styles.ghostButton}
                  aria-label={`Reject ${item.id}`}
                  onClick={() => props.onDecide?.(item.id, 'reject')}
                >
                  Reject
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </BentoCard>
  );
}
