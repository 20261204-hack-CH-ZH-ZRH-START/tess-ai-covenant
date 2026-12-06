import type { DashboardTraceSpan } from '../lib/types.ts';
import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface ToolTimelineProps {
  readonly events: readonly DashboardTraceSpan[];
}

export function ToolTimeline(props: ToolTimelineProps): JSX.Element {
  return (
    <BentoCard
      id="tool-timeline"
      title="Tool & Hook Timeline"
      badgeText={`${props.events.length} Spans`}
      tooltipText="Chronological execution timeline of capability checks, T01 lookups, and VerifierAI audits"
    >
      <ol className={styles.panelList} aria-live="polite">
        {props.events.map((evt) => (
          <li key={evt.id} className={styles.panelRow}>
            <div>
              <code className={styles.monoCode}>{evt.kind}</code>
              <p className={styles.subtleCaption}>{evt.summary}</p>
            </div>
            <span className={evt.status === 'blocked' ? styles.pillDanger : styles.pillOk}>
              {`${evt.latencyMs}ms`}
            </span>
          </li>
        ))}
      </ol>
    </BentoCard>
  );
}
