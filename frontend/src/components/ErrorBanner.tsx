import styles from './ErrorBanner.module.css';

interface ErrorBannerProps {
  title: string;
  message: string;
  onRetry?: () => void;
}

export default function ErrorBanner({
  title,
  message,
  onRetry,
}: ErrorBannerProps) {
  return (
    <div className={styles.banner} role="alert">
      <div>
        <strong>{title}</strong>
        <p>{message}</p>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry}>
          Reintentar
        </button>
      )}
    </div>
  );
}
