import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface NetworkPolicyPanelProps {
  readonly defaultDenyEgress: boolean;
  readonly allowedInternalPeers: readonly string[];
  readonly blockedExternalEgress: readonly string[];
}

export function NetworkPolicyPanel(props: NetworkPolicyPanelProps): JSX.Element {
  return (
    <BentoCard
      id="network-policy-panel"
      title="Network Egress Policy"
      badgeText={props.defaultDenyEgress ? 'Default-Deny' : 'Permissive'}
      tooltipText="Zero external internet egress; allows only internal tess-ai-core and sovereign inference endpoints"
    >
      <ul className={styles.panelList}>
        {props.allowedInternalPeers.map((peer) => (
          <li key={peer} className={styles.panelRow}>
            <code className={styles.monoCode}>{peer}</code>
            <span className={styles.pillOk}>ALLOW INTERNAL</span>
          </li>
        ))}
        {props.blockedExternalEgress.map((blocked) => (
          <li key={blocked} className={styles.panelRow}>
            <code className={styles.monoCode}>{blocked}</code>
            <span className={styles.pillDanger}>DENY EGRESS</span>
          </li>
        ))}
      </ul>
    </BentoCard>
  );
}
