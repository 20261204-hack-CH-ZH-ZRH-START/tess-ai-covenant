import styles from '../styles/DashboardPanelsStyles.module.css';
import { BentoCard } from './ui/cards/BentoCard/index.ts';

export interface SkillRefinementPanelProps {
  readonly skills: readonly { readonly id: string; readonly domain: string; readonly status: string }[];
}

export function SkillRefinementPanel(props: SkillRefinementPanelProps): JSX.Element {
  return (
    <BentoCard
      id="skill-refinement-panel"
      title="Skill Quarantine & Refinement"
      badgeText={`${props.skills.length} Skills`}
      tooltipText="Lifecycle staging from workspace/skills/quarantine to approved Swiss compliance skills"
    >
      <ul className={styles.panelList}>
        {props.skills.map((skill) => (
          <li key={skill.id} className={styles.panelRow}>
            <div>
              <strong>{skill.id}</strong>
              <p className={styles.subtleCaption}>{skill.domain}</p>
            </div>
            <span className={skill.status === 'approved' ? styles.pillOk : styles.pillWarn}>
              {skill.status}
            </span>
          </li>
        ))}
      </ul>
    </BentoCard>
  );
}
