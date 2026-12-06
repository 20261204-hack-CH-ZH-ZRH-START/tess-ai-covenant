import styles from './BentoCardStyles.module.css';

export interface BentoCardProps {
  readonly id: string;
  readonly title: string;
  readonly badgeText: string;
  readonly tooltipText: string;
  readonly children?: JSX.ReactNode;
}

export function BentoCard(props: BentoCardProps): JSX.Element {
  const tooltipId = `${props.id}-tooltip`;
  return (
    <section className={styles.card} aria-labelledby={`${props.id}-heading`}>
      <header className={styles.header}>
        <h2 id={`${props.id}-heading`} className={styles.title}>
          {props.title}
        </h2>
        <span
          className={styles.tooltipBadge}
          tabIndex={0}
          aria-describedby={tooltipId}
          title={props.tooltipText}
        >
          {props.badgeText}
        </span>
      </header>
      <span id={tooltipId} role="tooltip" className={styles.tooltipBadge}>
        {props.tooltipText}
      </span>
      <div>{props.children}</div>
    </section>
  );
}
