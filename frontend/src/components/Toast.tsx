import type { ToastMessage } from '../hooks/useToast';
import styles from './Toast.module.css';

interface ToastProps {
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}

export default function Toast({ toast, onDismiss }: ToastProps) {
  return (
    <li className={`${styles.toast} ${styles[toast.kind]}`} role="status">
      <span className={styles.marker} aria-hidden="true">
        {toast.kind === 'success' ? '✓' : '!'}
      </span>
      <span>{toast.message}</span>
      <button
        type="button"
        aria-label="Cerrar notificación"
        onClick={() => onDismiss(toast.id)}
      >
        ×
      </button>
    </li>
  );
}
