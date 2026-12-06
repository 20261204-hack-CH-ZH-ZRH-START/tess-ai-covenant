import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface RuntimeHealthPanelProps {
  readonly gatewayStatus: 'ok' | 'degraded';
  readonly rustCoreReachable: boolean;
  readonly activeRamSessions: number;
  readonly sseSubscribers: number;
}

export function RuntimeHealthPanel(props: RuntimeHealthPanelProps): JSX.Element {
  return (
    <BentoCard
      id="runtime-health-panel"
      title="Runtime & Core Health"
      badgeText={props.gatewayStatus === 'ok' ? 'Healthy' : 'Degraded'}
      tooltipText="Live health probe of OpenClaw gateway (:8082), tess-ai-core Rust bridge (:8081), and RAM store"
    >
      <ul className={styles.panelList}>
        <li className={styles.panelRow}>
          <span>Gateway (:8082)</span>
          <span className={props.gatewayStatus === 'ok' ? styles.pillOk : styles.pillWarn}>
            {props.gatewayStatus.toUpperCase()}
          </span>
        </li>
        <li className={styles.panelRow}>
          <span>Rust Solver (tess-ai-core)</span>
          <span className={props.rustCoreReachable ? styles.pillOk : styles.pillWarn}>
            {props.rustCoreReachable ? 'Connected' : 'Local Deterministic Fallback'}
          </span>
        </li>
        <li className={styles.panelRow}>
          <span>Ephemeral RAM Sessions / SSE</span>
          <code className={styles.monoCode}>{`${props.activeRamSessions} sessions · ${props.sseSubscribers} streams`}</code>
        </li>
      </ul>
    </BentoCard>
  );
}
