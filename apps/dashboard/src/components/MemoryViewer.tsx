import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface MemoryViewerProps {
  readonly entries: readonly { readonly id: string; readonly category: string; readonly summary: string }[];
}

export function MemoryViewer(props: MemoryViewerProps): JSX.Element {
  return (
    <BentoCard
      id="memory-viewer"
      title="Institutional Memory (Zero-PII)"
      badgeText="Non-Patient"
      tooltipText="Curated ADRs, frozen 2026-12-02 rule-pack digests, and counter UX preferences; zero patient inputs"
    >
      <ul className={styles.panelList}>
        {props.entries.map((entry) => (
          <li key={entry.id} className={styles.panelRow}>
            <div>
              <strong>{entry.id}</strong>
              <p className={styles.subtleCaption}>{entry.summary}</p>
            </div>
            <span className={styles.pillInfo}>{entry.category}</span>
          </li>
        ))}
      </ul>
    </BentoCard>
  );
}
