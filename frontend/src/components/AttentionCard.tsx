import { useEffect, useState, type DragEvent, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import type { Atencion, EstadoAtencion } from '../types/atencion';
import { ATTENTION_WARNING_AFTER_MS, formatElapsedTime, getElapsedMinutes } from '../utils/formatElapsedTime';
import { SERVICE_LABELS, STATE_LABELS } from '../utils/attentionLabels';
import { createWhatsappUrl } from '../utils/whatsapp';
import EmailPreviewModal from './EmailPreviewModal';
import Icon, { type IconName } from './icons/Icon';
import styles from './AttentionCard.module.css';

interface AttentionCardProps {
  attention: Atencion;
  now: number;
  compact?: boolean;
  whatsappPhone?: string | null;
  canDrag?: boolean;
  onChangeStatus: (attention: Atencion, state: EstadoAtencion) => void;
  onRetryNotification?: (attention: Atencion, email?: string) => Promise<void>;
  onDragStart?: (event: DragEvent<HTMLElement>) => void;
  onDragEnd?: () => void;
}

const STATE_ICONS: Record<EstadoAtencion, IconName> = {
  EN_ATENCION: 'clock',
  LISTA_PARA_RECOGER: 'ready',
  ENTREGADA: 'delivered',
  CANCELADA: 'cancelled',
};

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
  now,
  compact = false,
  whatsappPhone,
  canDrag = false,
  onChangeStatus,
  onRetryNotification,
  onDragStart,
  onDragEnd,
}: AttentionCardProps) {
  const [retryingNotification, setRetryingNotification] = useState(false);
  const [showAlternateEmail, setShowAlternateEmail] = useState(false);
  const [alternateEmail, setAlternateEmail] = useState('');
  const [showEmailPreview, setShowEmailPreview] = useState(false);
  const [printingTicket, setPrintingTicket] = useState(false);

  useEffect(() => {
    const resetPrint = () => setPrintingTicket(false);
    window.addEventListener('afterprint', resetPrint);
    return () => window.removeEventListener('afterprint', resetPrint);
  }, []);

  async function handleAlternateEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedEmail = alternateEmail.trim();
    if (!trimmedEmail || !onRetryNotification) return;
    setRetryingNotification(true);
    try {
      await onRetryNotification(attention, trimmedEmail);
      setShowAlternateEmail(false);
      setAlternateEmail('');
    } finally {
      setRetryingNotification(false);
    }
  }

  function handlePrintTicket() {
    flushSync(() => {
      setPrintingTicket(true);
    });
    window.print();
  }

  const elapsedMinutes = getElapsedMinutes(attention.fechaIngreso, now);
  const isDelayed =
    attention.estado === 'EN_ATENCION' &&
    elapsedMinutes !== null &&
    elapsedMinutes * 60_000 >= ATTENTION_WARNING_AFTER_MS;
  const whatsappUrl = whatsappPhone
    ? createWhatsappUrl(whatsappPhone, attention)
    : null;

  return (
    <article
      aria-label={`Atención de ${attention.mascotaNombre}, responsable ${attention.duenoNombre}`}
      className={`${styles.card} ${canDrag ? styles.draggable : ''} ${compact ? styles.compact : ''}`}
      draggable={canDrag}
      onDragEnd={onDragEnd}
      onDragStart={onDragStart}
    >
      <h3 className={styles.petName}>{attention.mascotaNombre}</h3>
      <p className={styles.owner}>{attention.duenoNombre}</p>
      <div className={styles.top}>
        <span className={styles.service}>
          <Icon name="service" size={15} />
          {SERVICE_LABELS[attention.tipoServicio]}
        </span>
        <span className={styles.attentionId}>ID #{attention.id}</span>
      </div>
      <div className={styles.stateRow}>
        <span className={`${styles.state} ${styles[attention.estado]}`}>
          <Icon name={STATE_ICONS[attention.estado]} size={14} />
          {STATE_LABELS[attention.estado]}
        </span>
      </div>
      <dl className={styles.details}>
        <div>
          <dt>Ingreso</dt>
          <dd>{formatDate(attention.fechaIngreso)}</dd>
        </div>
        <div>
          <dt>Tiempo transcurrido</dt>
          <dd className={isDelayed ? styles.elapsedWarning : styles.elapsed}>
            <Icon name="clock" size={14} />
            {formatElapsedTime(elapsedMinutes)}
          </dd>
        </div>
        {attention.notasServicio && (
          <div>
            <dt>Notas</dt>
            <dd>{attention.notasServicio}</dd>
          </div>
        )}
      </dl>
      {attention.notificacionEnviada === false && (
        <div className={styles.notificationWarning}>
          <p role="alert">Notificación pendiente: el correo no pudo enviarse.</p>
          {onRetryNotification && (
            <>
              <div className={styles.retryActions}>
                <button
                  className={styles.retryAction}
                  disabled={retryingNotification}
                  onClick={async () => {
                    setRetryingNotification(true);
                    try {
                      await onRetryNotification(attention);
                    } finally {
                      setRetryingNotification(false);
                    }
                  }}
                  type="button"
                >
                  {retryingNotification ? 'Reenviando…' : 'Reintentar correo'}
                </button>
                <button
                  aria-expanded={showAlternateEmail}
                  className={styles.retryAction}
                  disabled={retryingNotification}
                  onClick={() => setShowAlternateEmail((current) => !current)}
                  type="button"
                >
                  Otro correo
                </button>
              </div>
              {showAlternateEmail && (
                <form
                  className={styles.alternateEmailForm}
                  onSubmit={handleAlternateEmailSubmit}
                >
                  <input
                    aria-label="Correo alterno"
                    className={styles.alternateEmailInput}
                    disabled={retryingNotification}
                    onChange={(event) => setAlternateEmail(event.target.value)}
                    placeholder="otro@correo.com"
                    required
                    type="email"
                    value={alternateEmail}
                  />
                  <button
                    className={styles.alternateEmailSubmit}
                    disabled={retryingNotification || !alternateEmail.trim()}
                    type="submit"
                  >
                    Enviar
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      )}
      {isDelayed && (
        <p className={styles.elapsedAlert} role="status">
          <Icon name="clock" size={15} />
          Atención en proceso desde hace {formatElapsedTime(elapsedMinutes)}.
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
              <Icon name="ready" size={15} />
              Lista para recoger
            </button>
            <button
              className={styles.cancelAction}
              type="button"
              onClick={() => onChangeStatus(attention, 'CANCELADA')}
            >
              <Icon name="cancelled" size={15} />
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
            <Icon name="delivered" size={15} />
            Entregar
          </button>
        )}
        {whatsappUrl && (
          <a
            aria-label={`Abrir WhatsApp para ${attention.duenoNombre}`}
            className={styles.whatsappAction}
            href={whatsappUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            <Icon name="whatsapp" size={16} />
            WhatsApp
          </a>
        )}
        <button
          className={styles.utilityAction}
          onClick={() => setShowEmailPreview(true)}
          type="button"
        >
          <Icon name="mail" size={15} />
          Ver correo
        </button>
        <button
          className={styles.utilityAction}
          onClick={handlePrintTicket}
          type="button"
        >
          <Icon name="printer" size={15} />
          Ticket
        </button>
      </div>
      {printingTicket && (
        <div
          className={styles.printTicket}
          data-printing="true"
        >
          <h2>PetCareFlow — Comprobante de recepción</h2>
          <p>
            <strong>Atención:</strong> #{attention.id}
          </p>
          <p>
            <strong>Mascota:</strong> {attention.mascotaNombre}
          </p>
          <p>
            <strong>Responsable:</strong> {attention.duenoNombre}
          </p>
          <p>
            <strong>Correo:</strong> {attention.duenoCorreo}
          </p>
          <p>
            <strong>Servicio:</strong> {SERVICE_LABELS[attention.tipoServicio]}
          </p>
          <p>
            <strong>Estado:</strong> {STATE_LABELS[attention.estado]}
          </p>
          <p>
            <strong>Ingreso:</strong> {formatDate(attention.fechaIngreso)}
          </p>
          {attention.notasServicio && (
            <p>
              <strong>Observaciones:</strong> {attention.notasServicio}
            </p>
          )}
        </div>
      )}
      {showEmailPreview && (
        <EmailPreviewModal
          attention={attention}
          onClose={() => setShowEmailPreview(false)}
        />
      )}
    </article>
  );
}
