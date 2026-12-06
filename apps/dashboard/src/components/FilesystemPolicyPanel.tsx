import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface FilesystemPolicyPanelProps {
  readonly rules: readonly {
    readonly mountPath: string;
    readonly mode: string;
    readonly purpose: string;
  }[];
}

export function FilesystemPolicyPanel(props: FilesystemPolicyPanelProps): JSX.Element {
  return (
    <BentoCard
      id="filesystem-policy-panel"
      title="Filesystem Mount Policy"
      badgeText={`${props.rules.length} Mounts`}
      tooltipText="Read-only rootfs and rule packs with ephemeral tmpfs scratch wiped on consultation reset"
    >
      <ul className={styles.panelList}>
        {props.rules.map((rule) => (
          <li key={rule.mountPath} className={styles.panelRow}>
            <div>
              <code className={styles.monoCode}>{rule.mountPath}</code>
              <p className={styles.subtleCaption}>{rule.purpose}</p>
            </div>
            <span className={rule.mode.includes('ro') ? styles.pillOk : styles.pillInfo}>
              {rule.mode}
            </span>
          </li>
        ))}
      </ul>
    </BentoCard>
  );
}
