import { useState } from 'react';
import type { Atencion, EstadoAtencion } from '../types/atencion';
import EmptyState from './EmptyState';
import ErrorBanner from './ErrorBanner';
import AttentionCard from './AttentionCard';
import styles from './AttentionBoard.module.css';

interface AttentionBoardProps {
  atenciones: Atencion[];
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

const STATE_LABELS: Record<EstadoAtencion, string> = {
  EN_ATENCION: 'En atención',
  LISTA_PARA_RECOGER: 'Lista para recoger',
  ENTREGADA: 'Entregadas',
  CANCELADA: 'Canceladas',
};

export default function AttentionBoard({
  atenciones,
  loading,
  error,
  onRetry,
  onChangeStatus,
}: AttentionBoardProps) {
  const [filter, setFilter] = useState<EstadoAtencion | 'TODAS'>('TODAS');
  const visible = filter === 'TODAS'
    ? atenciones
    : atenciones.filter((attention) => attention.estado === filter);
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
            {Object.entries(STATE_LABELS).map(([state, label]) => (
              <option key={state} value={state}>
                {label}
              </option>
            ))}
          </select>
        </label>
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
              title="No hay atenciones en este estado"
              message="Prueba con otro filtro para ver el flujo operativo."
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
                    aria-label={STATE_LABELS[state]}
                  >
                    <div className={styles.columnHeading}>
                      <h3>{STATE_LABELS[state]}</h3>
                      <span>{cards.length}</span>
                    </div>
                    <div className={styles.cards}>
                      {cards.length > 0 ? (
                        cards.map((attention) => (
                          <AttentionCard
                            key={attention.id}
                            attention={attention}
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
                <h3>Canceladas</h3>
                <span>{cancelled.length}</span>
              </div>
              <div className={styles.columns}>
                {cancelled.map((attention) => (
                  <AttentionCard
                    key={attention.id}
                    attention={attention}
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
