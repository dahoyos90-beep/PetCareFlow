import { useEffect, useMemo, useState, type DragEvent } from 'react';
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
  onRetryNotification?: (attention: Atencion, email?: string) => Promise<void>;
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

const VALID_DRAG_TRANSITIONS: Record<EstadoAtencion, EstadoAtencion[]> = {
  EN_ATENCION: ['LISTA_PARA_RECOGER', 'CANCELADA'],
  LISTA_PARA_RECOGER: ['ENTREGADA'],
  ENTREGADA: [],
  CANCELADA: [],
};

function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function attentionDateKey(value: string): string | null {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : dateKey(date);
}

export default function AttentionBoard({
  atenciones,
  duenos,
  mascotas,
  loading,
  error,
  onRetry,
  onChangeStatus,
  onRetryNotification,
}: AttentionBoardProps) {
  const [activeView, setActiveView] = useState<EstadoAtencion | 'TODAS'>('TODAS');
  const [query, setQuery] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const [selectedDate, setSelectedDate] = useState(() => dateKey(new Date()));
  const [draggedAttention, setDraggedAttention] = useState<Atencion | null>(null);
  const [dropTarget, setDropTarget] = useState<EstadoAtencion | null>(null);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const normalizedQuery = normalizeSearchValue(query);
  const today = dateKey(new Date(now));
  const visibleAttentions = useMemo(
    () =>
      atenciones.filter((attention) => {
        const day = activeView === 'TODAS' ? today : selectedDate;
        if (attentionDateKey(attention.fechaIngreso) !== day) return false;
        const searchableText = normalizeSearchValue(
          [
            attention.mascotaNombre,
            attention.duenoNombre,
            SERVICE_LABELS[attention.tipoServicio],
          ].join(' '),
        );
        return searchableText.includes(normalizedQuery);
      }),
    [atenciones, activeView, normalizedQuery, selectedDate, today],
  );
  const visibleBoardStates =
    activeView === 'TODAS' ? BOARD_STATES : [activeView];
  const yesterdayDate = new Date(now);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = dateKey(yesterdayDate);

  function chooseQuickDate(dayOffset: number) {
    const date = new Date(now);
    date.setDate(date.getDate() + dayOffset);
    setSelectedDate(dateKey(date));
  }

  function startDragging(
    event: DragEvent<HTMLElement>,
    attention: Atencion,
  ) {
    if (VALID_DRAG_TRANSITIONS[attention.estado].length === 0) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(attention.id));
    setDraggedAttention(attention);
  }

  function allowDrop(
    event: DragEvent<HTMLElement>,
    target: EstadoAtencion,
  ) {
    if (
      draggedAttention &&
      VALID_DRAG_TRANSITIONS[draggedAttention.estado].includes(target)
    ) {
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
      setDropTarget(target);
    }
  }

  function dropAttention(event: DragEvent<HTMLElement>, target: EstadoAtencion) {
    event.preventDefault();
    if (
      draggedAttention &&
      VALID_DRAG_TRANSITIONS[draggedAttention.estado].includes(target)
    ) {
      onChangeStatus(draggedAttention, target);
    }
    setDraggedAttention(null);
    setDropTarget(null);
  }

  return (
    <section
      className={`${styles.section} ${activeView === 'TODAS' ? '' : styles.sectionWithDate}`}
      aria-labelledby="board-title"
    >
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
          <nav className={styles.viewTabs} aria-label="Filtros de estado">
            {(['TODAS', ...BOARD_STATES] as const).map((view) => (
              <button
                aria-pressed={activeView === view}
                className={
                  activeView === view ? styles.viewTabActive : styles.viewTab
                }
                key={view}
                onClick={() => setActiveView(view)}
                type="button"
              >
                {view === 'TODAS' ? 'Todas' : BOARD_STATE_LABELS[view]}
              </button>
            ))}
          </nav>
          {activeView !== 'TODAS' && (
            <div className={styles.dateControls}>
              <label htmlFor="attention-date">Consultar fecha</label>
              <input
                id="attention-date"
                aria-label="Consultar fecha"
                onChange={(event) => setSelectedDate(event.target.value)}
                type="date"
                value={selectedDate}
              />
              <button
                aria-pressed={selectedDate === today}
                onClick={() => chooseQuickDate(0)}
                type="button"
              >
                Hoy
              </button>
              <button
                aria-pressed={selectedDate === yesterday}
                onClick={() => chooseQuickDate(-1)}
                type="button"
              >
                Ayer
              </button>
            </div>
          )}
          <div className={styles.columnsViewport}>
            <div
              className={
                activeView === 'TODAS'
                  ? styles.columns
                  : `${styles.columns} ${styles.focusedColumns}`
              }
            >
              {visibleBoardStates.map((state) => {
                const matchingCards = visibleAttentions
                  .filter((attention) => attention.estado === state)
                  .sort(
                    (a, b) =>
                      new Date(b.fechaIngreso).getTime() -
                      new Date(a.fechaIngreso).getTime(),
                  );
                const cards =
                  activeView === 'TODAS'
                    ? matchingCards.slice(0, 4)
                    : matchingCards;
                return (
                  <section
                    className={`${styles.column} ${dropTarget === state ? styles.dropTarget : ''}`}
                    key={state}
                    aria-label={BOARD_STATE_LABELS[state]}
                    onDragOver={(event) => allowDrop(event, state)}
                    onDragLeave={() => {
                      if (dropTarget === state) setDropTarget(null);
                    }}
                    onDrop={(event) => dropAttention(event, state)}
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
                      <span>{matchingCards.length}</span>
                    </div>
                    <div className={styles.cards}>
                      {cards.length > 0 ? (
                        cards.map((attention) => (
                          <AttentionCard
                            key={attention.id}
                            attention={attention}
                            now={now}
                            compact={activeView === 'TODAS'}
                            whatsappPhone={getWhatsappPhoneForAttention(
                              attention,
                              mascotas,
                              duenos,
                            )}
                            onChangeStatus={onChangeStatus}
                            onRetryNotification={onRetryNotification}
                            canDrag={VALID_DRAG_TRANSITIONS[attention.estado].length > 0}
                            onDragStart={(event) => startDragging(event, attention)}
                            onDragEnd={() => {
                              setDraggedAttention(null);
                              setDropTarget(null);
                            }}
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
                      {activeView === 'TODAS' && matchingCards.length > 4 && (
                        <button
                          className={styles.seeAll}
                          onClick={() => {
                            setSelectedDate(today);
                            setActiveView(state);
                          }}
                          type="button"
                        >
                          Ver todas →
                        </button>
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
