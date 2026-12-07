import { useEffect, useState, type FormEvent } from 'react';
import type { Atencion, EstadoAtencion } from '../types/atencion';
import styles from './StatusUpdateModal.module.css';

interface StatusUpdateModalProps {
  attention: Atencion;
  nextState: EstadoAtencion;
  submitting: boolean;
  onClose: () => void;
  onConfirm: (notes: string) => Promise<boolean>;
}

const STATE_LABELS: Record<EstadoAtencion, string> = {
  EN_ATENCION: 'En atención',
  LISTA_PARA_RECOGER: 'Lista para recoger',
  ENTREGADA: 'Entregada',
  CANCELADA: 'Cancelada',
};

export default function StatusUpdateModal({
  attention,
  nextState,
  submitting,
  onClose,
  onConfirm,
}: StatusUpdateModalProps) {
  const [notes, setNotes] = useState('');

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !submitting) onClose();
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose, submitting]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const confirmed = await onConfirm(notes.trim());
    if (confirmed) onClose();
  }

  return (
    <div className={styles.backdrop} onMouseDown={(event) => {
      if (event.target === event.currentTarget && !submitting) onClose();
    }}>
      <section
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="status-dialog-title"
        aria-describedby="status-dialog-description"
      >
        <div className={styles.heading}>
          <span className={styles.icon} aria-hidden="true">
            ↗
          </span>
          <button
            className={styles.close}
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
            disabled={submitting}
          >
            ×
          </button>
          <p className={styles.eyebrow}>ACTUALIZAR ATENCIÓN</p>
          <h2 id="status-dialog-title">
            {nextState === 'CANCELADA'
              ? 'Confirmar cancelación'
              : STATE_LABELS[nextState]}
          </h2>
          <p id="status-dialog-description">
            {nextState === 'CANCELADA'
              ? <>La atención de <strong>{attention.mascotaNombre}</strong> se marcará como cancelada y no podrá reabrirse.</>
              : <>Vas a cambiar el estado de <strong>{attention.mascotaNombre}</strong>.</>}
          </p>
        </div>
        <form className={styles.form} onSubmit={handleSubmit}>
          <label htmlFor="status-notes">
            Nota de servicio <span>(opcional)</span>
            <textarea
              id="status-notes"
              rows={3}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Agrega observaciones para el historial"
            />
          </label>
          <div className={styles.actions}>
            <button
              className={styles.secondary}
              type="button"
              onClick={onClose}
              disabled={submitting}
            >
              Volver
            </button>
            <button className={styles.confirm} type="submit" disabled={submitting}>
              {submitting
                ? 'Actualizando…'
                : nextState === 'CANCELADA'
                  ? 'Confirmar cancelación'
                  : 'Confirmar cambio'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
