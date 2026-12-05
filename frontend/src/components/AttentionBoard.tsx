import { useEffect, useMemo, useState } from 'react';
import type { Atencion, EstadoAtencion } from '../types/atencion';
import type { Dueno } from '../types/dueno';
import type { Mascota } from '../types/mascota';
import { normalizeSearchValue } from '../utils/analytics';
import { SERVICE_LABELS } from '../utils/attentionLabels';
import { downloadAtencionesCsv } from '../utils/exportAtencionesCsv';
import { getWhatsappPhoneForAttention } from '../utils/whatsapp';
import EmptyState from './EmptyState';
import ErrorBanner from './ErrorBanner';
import AttentionCard from './AttentionCard';
import Icon from './icons/Icon';
import styles from './AttentionBoard.module.css';

interface AttentionBoardProps {
  atenciones: Atencion[];
  duenos: Dueno[];
  mascotas: Mascota[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onChangeStatus: (attention: Atencion, state: EstadoAtencion) => void;
}

const BOARD_STATES: EstadoAtencion[] = [
  'EN_ATENCION',
  'LISTA_PARA_RECOGER',
  'ENTREGADA',
];

const BOARD_STATE_LABELS: Record<EstadoAtencion, string> = {
  EN_ATENCION: 'En atención',
  LISTA_PARA_RECOGER: 'Lista para recoger',
  ENTREGADA: 'Entregadas',
  CANCELADA: 'Canceladas',
};

export default function AttentionBoard({
  atenciones,
  duenos,
  mascotas,
  loading,
  error,
  onRetry,
  onChangeStatus,
}: AttentionBoardProps) {
  const [filter, setFilter] = useState<EstadoAtencion | 'TODAS'>('TODAS');
  const [query, setQuery] = useState('');
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const normalizedQuery = normalizeSearchValue(query);
  const visible = useMemo(
    () =>
      atenciones.filter((attention) => {
        const matchesState = filter === 'TODAS' || attention.estado === filter;
        const searchableText = normalizeSearchValue(
          [
            attention.mascotaNombre,
            attention.duenoNombre,
            SERVICE_LABELS[attention.tipoServicio],
          ].join(' '),
        );
        return matchesState && searchableText.includes(normalizedQuery);
      }),
    [atenciones, filter, normalizedQuery],
  );
  const visibleBoardStates =
    filter === 'TODAS' || filter === 'CANCELADA'
      ? filter === 'TODAS'
        ? BOARD_STATES
        : []
      : [filter];
  const cancelled = visible.filter((attention) => attention.estado === 'CANCELADA');

  return (
    <section className={styles.section} aria-labelledby="board-title">
      <div className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>FLUJO DEL DÍA</p>
          <h2 id="board-title">Tablero de atenciones</h2>
        </div>
      </div>
      <div className={styles.toolbar}>
        <label className={styles.search}>
          <Icon name="search" />
          <span className={styles.visuallyHidden}>
            Buscar por mascota, dueño o servicio
          </span>
          <input
            aria-label="Buscar por mascota, dueño o servicio"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar mascota, dueño o servicio…"
            type="search"
            value={query}
          />
        </label>
        <label className={styles.filter}>
          <span>Filtrar por estado</span>
          <select
            aria-label="Filtrar por estado"
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value as EstadoAtencion | 'TODAS')
            }
          >
            <option value="TODAS">Todos los estados</option>
            {Object.entries(BOARD_STATE_LABELS).map(([state, label]) => (
              <option key={state} value={state}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button
          className={styles.exportButton}
          onClick={() => downloadAtencionesCsv(atenciones)}
          type="button"
        >
          <Icon name="download" />
          Exportar CSV del día
        </button>
      </div>
      {error && (
        <ErrorBanner
          title="No se pudieron cargar las atenciones"
          message={error}
          onRetry={onRetry}
        />
      )}
      {loading ? (
        <p className={styles.loading} role="status">
          Cargando atenciones…
        </p>
      ) : atenciones.length === 0 ? (
        <EmptyState
          title="Todavía no hay atenciones"
          message="Las nuevas atenciones aparecerán aquí cuando registres un servicio."
        />
      ) : (
        <>
          {visible.length === 0 && (
            <EmptyState
              title={normalizedQuery ? 'No se encontraron coincidencias' : 'No hay atenciones en este estado'}
              message={
                normalizedQuery
                  ? 'Prueba con otro nombre, dueño o servicio.'
                  : 'Prueba con otro filtro para ver el flujo operativo.'
              }
            />
          )}
          {visibleBoardStates.length > 0 && (
            <div className={styles.columns}>
              {visibleBoardStates.map((state) => {
                const cards = visible.filter(
                  (attention) => attention.estado === state,
                );
                return (
                  <section
                    className={styles.column}
                    key={state}
                    aria-label={BOARD_STATE_LABELS[state]}
                  >
                    <div className={styles.columnHeading}>
                      <h3>
                        <Icon
                          name={
                            state === 'EN_ATENCION'
                              ? 'clock'
                              : state === 'LISTA_PARA_RECOGER'
                                ? 'ready'
                                : 'delivered'
                          }
                        />
                        {BOARD_STATE_LABELS[state]}
                      </h3>
                      <span>{cards.length}</span>
                    </div>
                    <div className={styles.cards}>
                      {cards.length > 0 ? (
                        cards.map((attention) => (
                          <AttentionCard
                            key={attention.id}
                            attention={attention}
                            now={now}
                            whatsappPhone={getWhatsappPhoneForAttention(
                              attention,
                              mascotas,
                              duenos,
                            )}
                            onChangeStatus={onChangeStatus}
                          />
                        ))
                      ) : (
                        <EmptyState
                          title="Columna vacía"
                          message="No hay atenciones en este estado."
                        />
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
          {cancelled.length > 0 && (
            <section className={styles.cancelled} aria-label="Atenciones canceladas">
              <div className={styles.columnHeading}>
                <h3>
                  <Icon name="cancelled" />
                  Canceladas
                </h3>
                <span>{cancelled.length}</span>
              </div>
              <div className={styles.columns}>
                {cancelled.map((attention) => (
                  <AttentionCard
                    key={attention.id}
                    attention={attention}
                    now={now}
                    whatsappPhone={getWhatsappPhoneForAttention(
                      attention,
                      mascotas,
                      duenos,
                    )}
                    onChangeStatus={onChangeStatus}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </section>
  );
}
