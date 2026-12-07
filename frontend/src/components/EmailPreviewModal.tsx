import type { Atencion } from '../types/atencion';
import { buildEmailPreview } from '../utils/emailPreview';
import Icon from './icons/Icon';
import styles from './EmailPreviewModal.module.css';

interface EmailPreviewModalProps {
  attention: Atencion;
  onClose: () => void;
}

export default function EmailPreviewModal({
  attention,
  onClose,
}: EmailPreviewModalProps) {
  const preview = buildEmailPreview(attention);

  return (
    <div
      className={styles.backdrop}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      role="presentation"
    >
      <div
        aria-label="Vista previa del correo"
        aria-modal="true"
        className={styles.dialog}
        role="dialog"
      >
        <div className={styles.heading}>
          <div className={styles.icon} aria-hidden="true">
            <Icon name="mail" size={18} />
          </div>
          <button
            aria-label="Cerrar vista previa"
            className={styles.close}
            onClick={onClose}
            type="button"
          >
            ×
          </button>
          <p className={styles.eyebrow}>VISTA PREVIA DEL CORREO</p>
          <h2>{preview.subject}</h2>
          <p className={styles.recipient}>
            Destinatario registrado: <strong>{attention.duenoCorreo}</strong>
          </p>
        </div>

        <div className={styles.body}>
          <iframe
            className={styles.frame}
            sandbox=""
            srcDoc={preview.html}
            title="Vista previa HTML del correo"
          />
        </div>

        <div className={styles.actions}>
          <button className={styles.closeAction} onClick={onClose} type="button">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
