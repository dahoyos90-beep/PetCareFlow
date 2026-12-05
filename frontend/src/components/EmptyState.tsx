import styles from './EmptyState.module.css';

interface EmptyStateProps {
  title: string;
  message: string;
}

export default function EmptyState({ title, message }: EmptyStateProps) {
  return (
    <div className={styles.empty}>
      <span className={styles.mark} aria-hidden="true">
        —
      </span>
      <strong>{title}</strong>
      <p>{message}</p>
    </div>
  );
}
