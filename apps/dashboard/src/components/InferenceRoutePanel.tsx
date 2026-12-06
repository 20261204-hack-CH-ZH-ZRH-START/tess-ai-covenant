import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface InferenceRoutePanelProps {
  readonly routes: readonly {
    readonly tier: string;
    readonly model: string;
    readonly locality: string;
    readonly fallback: string;
  }[];
}

export function InferenceRoutePanel(props: InferenceRoutePanelProps): JSX.Element {
  return (
    <BentoCard
      id="inference-route-panel"
      title="Sovereign Inference Routes"
      badgeText="Zero-Training"
      tooltipText="Routes through local ONNX/vLLM Kev-4B and Swiss Apertus-8B/70B with deterministic Rust fallback"
    >
      <ul className={styles.panelList}>
        {props.routes.map((route) => (
          <li key={route.tier} className={styles.panelRow}>
            <div>
              <strong>{route.tier}</strong>
              <p className={styles.monoCode}>{`${route.model} (${route.locality})`}</p>
            </div>
            <span className={styles.pillInfo}>{`fb: ${route.fallback}`}</span>
          </li>
        ))}
      </ul>
    </BentoCard>
  );
}
