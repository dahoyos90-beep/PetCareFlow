import type { Atencion, EstadoAtencion } from '../types/atencion';
import styles from './AttentionCard.module.css';

interface AttentionCardProps {
  attention: Atencion;
  onChangeStatus: (attention: Atencion, state: EstadoAtencion) => void;
}

const SERVICE_LABELS = {
  BANO_Y_CORTE: 'Baño y corte',
  GUARDERIA_DIA: 'Guardería por día',
  CONSULTA_GENERAL: 'Consulta general',
  DESPARASITACION: 'Desparasitación',
} as const;

const STATE_LABELS = {
  EN_ATENCION: 'En atención',
  LISTA_PARA_RECOGER: 'Lista para recoger',
  ENTREGADA: 'Entregada',
  CANCELADA: 'Cancelada',
} as const;

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Fecha no disponible'
    : new Intl.DateTimeFormat('es-CO', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date);
}

export default function AttentionCard({
  attention,
  onChangeStatus,
}: AttentionCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <span className={styles.service}>
          {SERVICE_LABELS[attention.tipoServicio]}
        </span>
        <span className={`${styles.state} ${styles[attention.estado]}`}>
          {STATE_LABELS[attention.estado]}
        </span>
      </div>
      <h3 className={styles.petName}>{attention.mascotaNombre}</h3>
      <p className={styles.owner}>Responsable: {attention.duenoNombre}</p>
      <dl className={styles.details}>
        <div>
          <dt>Ingreso</dt>
          <dd>{formatDate(attention.fechaIngreso)}</dd>
        </div>
        {attention.notasServicio && (
          <div>
            <dt>Notas</dt>
            <dd>{attention.notasServicio}</dd>
          </div>
        )}
      </dl>
      {attention.notificacionEnviada === false && (
        <p className={styles.notificationWarning} role="alert">
          Notificación pendiente: el correo no pudo enviarse.
        </p>
      )}
      <div className={styles.actions}>
        {attention.estado === 'EN_ATENCION' && (
          <>
            <button
              className={styles.primaryAction}
              type="button"
              onClick={() => onChangeStatus(attention, 'LISTA_PARA_RECOGER')}
            >
              Lista para recoger
            </button>
            <button
              className={styles.cancelAction}
              type="button"
              onClick={() => onChangeStatus(attention, 'CANCELADA')}
            >
              Cancelar
            </button>
          </>
        )}
        {attention.estado === 'LISTA_PARA_RECOGER' && (
          <button
            className={styles.primaryAction}
            type="button"
            onClick={() => onChangeStatus(attention, 'ENTREGADA')}
          >
            Entregar
          </button>
        )}
      </div>
    </article>
  );
}
