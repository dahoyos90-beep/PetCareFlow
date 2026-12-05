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
  'CANCELADA',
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
  const [activeView, setActiveView] = useState<EstadoAtencion | 'TODAS'>('TODAS');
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
        const matchesState =
          activeView === 'TODAS' || attention.estado === activeView;
        const searchableText = normalizeSearchValue(
          [
            attention.mascotaNombre,
            attention.duenoNombre,
            SERVICE_LABELS[attention.tipoServicio],
          ].join(' '),
        );
        return matchesState && searchableText.includes(normalizedQuery);
      }),
    [atenciones, activeView, normalizedQuery],
  );
  const visibleBoardStates =
    activeView === 'TODAS' ? BOARD_STATES : [activeView];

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
      ) : (
        <>
          <nav
            className={styles.viewTabs}
            aria-label="Vistas del tablero"
            role="tablist"
          >
            {(['TODAS', ...BOARD_STATES] as const).map((view) => (
              <button
                aria-controls="attention-columns"
                aria-selected={activeView === view}
                className={
                  activeView === view ? styles.viewTabActive : styles.viewTab
                }
                id={`attention-tab-${view.toLowerCase()}`}
                key={view}
                onClick={() => setActiveView(view)}
                role="tab"
                type="button"
              >
                {view === 'TODAS' ? 'Todas las columnas' : BOARD_STATE_LABELS[view]}
              </button>
            ))}
          </nav>
          <div
            aria-labelledby={`attention-tab-${activeView.toLowerCase()}`}
            className={styles.columnsViewport}
            id="attention-columns"
            role="tabpanel"
            tabIndex={0}
          >
            <div
              className={
                activeView === 'TODAS'
                  ? styles.columns
                  : `${styles.columns} ${styles.focusedColumns}`
              }
            >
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
                                : state === 'ENTREGADA'
                                  ? 'delivered'
                                  : 'cancelled'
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
                          title={
                            normalizedQuery
                              ? 'Sin coincidencias'
                              : 'Columna vacía'
                          }
                          message={
                            normalizedQuery
                              ? 'Prueba con otro nombre, dueño o servicio.'
                              : 'No hay atenciones en este estado.'
                          }
                        />
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
