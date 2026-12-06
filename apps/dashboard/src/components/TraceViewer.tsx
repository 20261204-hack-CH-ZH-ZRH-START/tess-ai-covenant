import type { DashboardTraceSpan } from '../lib/types.ts';
import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface TraceViewerProps {
  readonly traceparent: string;
  readonly spans: readonly DashboardTraceSpan[];
}

export function TraceViewer(props: TraceViewerProps): JSX.Element {
  return (
    <BentoCard
      id="trace-viewer"
      title="W3C Trace Viewer"
      badgeText="OpenTelemetry"
      tooltipText="Distributed W3C traceparent spans across OpenClaw hooks and tess-ai-core Rust solver"
    >
      <p className={styles.monoCode}>{props.traceparent}</p>
      <ul className={styles.panelList}>
        {props.spans.map((span) => (
          <li key={span.id} className={styles.panelRow}>
            <span>{`${span.agentId} · ${span.kind}`}</span>
            <span className={styles.pillOk}>{`${span.status} (${span.latencyMs}ms)`}</span>
          </li>
        ))}
      </ul>
    </BentoCard>
  );
}
