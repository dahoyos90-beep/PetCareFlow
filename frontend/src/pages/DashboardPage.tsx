import { useEffect, useState } from 'react';
import { atencionService } from '../api/atencionService';
import { duenoService } from '../api/duenoService';
import { mascotaService } from '../api/mascotaService';
import AttentionBoard from '../components/AttentionBoard';
import DashboardAnalytics from '../components/analytics/DashboardAnalytics';
import ErrorBanner from '../components/ErrorBanner';
import Footer from '../components/Footer';
import Header from '../components/Header';
import ReceptionWizard from '../components/ReceptionWizard';
import StatusUpdateModal from '../components/StatusUpdateModal';
import ToastContainer from '../components/ToastContainer';
import { useAtenciones } from '../hooks/useAtenciones';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { useDuenos } from '../hooks/useDuenos';
import { useMascotas } from '../hooks/useMascotas';
import { useTheme } from '../hooks/useTheme';
import { useToast } from '../hooks/useToast';
import type {
  Atencion,
  AtencionEstadoRequest,
  EstadoAtencion,
} from '../types/atencion';
import type { DuenoRequest } from '../types/dueno';
import type { MascotaRequest } from '../types/mascota';
import styles from './DashboardPage.module.css';

type MainView = 'reception' | 'board' | 'analytics';

const MAIN_VIEWS: Array<{ id: MainView; label: string }> = [
  { id: 'reception', label: 'Recepción' },
  { id: 'board', label: 'Tablero operativo' },
  { id: 'analytics', label: 'Analítica y métricas' },
];

interface PendingTransition {
  attention: Atencion;
  nextState: EstadoAtencion;
}

function messageFrom(error: unknown): string {
  if (error instanceof Error) return error.message;
  return 'Ocurrió un error inesperado. Intenta de nuevo.';
}

export default function DashboardPage() {
  const owners = useDuenos();
  const pets = useMascotas();
  const attentionList = useAtenciones();
  const notifications = useToast();
  const transitionAction = useAsyncAction();
  const { theme, toggleTheme } = useTheme();
  const [activeView, setActiveView] = useState<MainView>('reception');
  const [pendingTransition, setPendingTransition] =
    useState<PendingTransition | null>(null);
  const [showServerWarmup, setShowServerWarmup] = useState(false);
  const serverLoading =
    owners.loading || pets.loading || attentionList.loading;

  useEffect(() => {
    if (!serverLoading) {
      setShowServerWarmup(false);
      return;
    }

    const timer = window.setTimeout(() => setShowServerWarmup(true), 1800);
    return () => window.clearTimeout(timer);
  }, [serverLoading]);

  async function createOwner(owner: DuenoRequest) {
    try {
      const created = await duenoService.crear(owner);
      await owners.reload();
      notifications.success('Dueño registrado correctamente.');
      return created;
    } catch (error) {
      notifications.error(messageFrom(error));
      throw error;
    }
  }

  async function createPet(pet: MascotaRequest) {
    try {
      const created = await mascotaService.crear(pet);
      await pets.reload();
      notifications.success('Mascota registrada correctamente.');
      return created;
    } catch (error) {
      notifications.error(messageFrom(error));
      throw error;
    }
  }

  async function createAttention(attention: {
    mascotaId: number;
    tipoServicio: Atencion['tipoServicio'];
    notasServicio?: string;
  }) {
    try {
      const created = await atencionService.crear(attention);
      attentionList.setAtenciones((current) => [created, ...current]);
      notifications.success('Atención agregada al tablero.');
      return created;
    } catch (error) {
      notifications.error(messageFrom(error));
      throw error;
    }
  }

  function requestStatusChange(
    attention: Atencion,
    nextState: EstadoAtencion,
  ) {
    setPendingTransition({ attention, nextState });
  }

  async function confirmStatusChange(notes: string): Promise<boolean> {
    if (!pendingTransition) return false;
    const body: AtencionEstadoRequest = {
      estado: pendingTransition.nextState,
      ...(notes ? { notasServicio: notes } : {}),
    };
    const result = await transitionAction.run(() =>
      atencionService.cambiarEstado(pendingTransition.attention.id, body),
    );
    if (!result.ok) {
      notifications.error(messageFrom(result.error));
      return false;
    }

    attentionList.setAtenciones((current) =>
      current.map((attention) =>
        attention.id === result.value.id ? result.value : attention,
      ),
    );
    notifications.success(
      `${result.value.mascotaNombre}: ${result.value.estado.replaceAll('_', ' ').toLowerCase()}.`,
    );
    return true;
  }

  async function retryNotification(attention: Atencion, email?: string) {
    try {
      const updated = await atencionService.reintentarNotificacion(attention.id, email);
      attentionList.setAtenciones((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      const trimmedEmail = email?.trim();
      notifications.success(
        trimmedEmail
          ? `Correo reenviado a ${trimmedEmail}.`
          : 'Correo reenviado correctamente.',
      );
    } catch (error) {
      notifications.error(messageFrom(error));
    }
  }

  const ownerError =
    owners.error instanceof Error
      ? owners.error.message
      : owners.error
        ? 'No fue posible cargar los dueños.'
        : null;
  const petError =
    pets.error instanceof Error
      ? pets.error.message
      : pets.error
        ? 'No fue posible cargar las mascotas.'
        : null;

  return (
    <div className={styles.page}>
      <Header onToggleTheme={toggleTheme} theme={theme} />
      <main
        className={
          activeView === 'board'
            ? `${styles.main} ${styles.mainBoard}`
            : styles.main
        }
      >
        <section className={styles.intro}>
          <div>
            <p className={styles.eyebrow}>GESTIÓN DIARIA</p>
            <h1>Hola, equipo</h1>
            <p className={styles.subtitle}>
              Coordina los ingresos y servicios de cada mascota.
            </p>
            {showServerWarmup && (
              <p className={styles.serverWarmup} role="status">
                El servidor gratuito de Render está despertando; esta primera
                carga puede tardar un poco. Gracias por esperar.
              </p>
            )}
          </div>
          <div className={styles.summary} aria-label="Resumen del tablero">
            <span className={styles.summaryIcon} aria-hidden="true">
              +
            </span>
            <span>
              <strong>{attentionList.atenciones.length}</strong>
              <small>atenciones en seguimiento</small>
            </span>
          </div>
        </section>

        <nav aria-label="Vistas principales" className={styles.mainTabs} role="tablist">
          {MAIN_VIEWS.map((view) => (
            <button
              aria-controls={`main-panel-${view.id}`}
              aria-selected={activeView === view.id}
              className={activeView === view.id ? styles.mainTabActive : styles.mainTab}
              id={`main-tab-${view.id}`}
              key={view.id}
              onClick={() => setActiveView(view.id)}
              role="tab"
              type="button"
            >
              {view.label}
            </button>
          ))}
        </nav>

        {(ownerError || petError) && activeView === 'reception' && (
          <div className={styles.errors}>
            {ownerError && (
              <ErrorBanner
                title="Error de dueños"
                message={ownerError}
                onRetry={() => void owners.reload()}
              />
            )}
            {petError && (
              <ErrorBanner
                title="Error de mascotas"
                message={petError}
                onRetry={() => void pets.reload()}
              />
            )}
          </div>
        )}

        <div
          aria-labelledby={`main-tab-${activeView}`}
          className={`${styles.viewPanel} ${activeView === 'board' ? styles.boardPanel : ''}`}
          id={`main-panel-${activeView}`}
          role="tabpanel"
          tabIndex={0}
        >
          {activeView === 'reception' && (
            <ReceptionWizard
              atenciones={attentionList.atenciones}
              duenos={owners.duenos}
              duenosLoading={owners.loading}
              mascotas={pets.mascotas}
              mascotasLoading={pets.loading}
              onCreateAttention={createAttention}
              onCreateOwner={createOwner}
              onCreatePet={createPet}
              onComplete={() => setActiveView('board')}
            />
          )}

          {activeView === 'board' && (
            <AttentionBoard
              atenciones={attentionList.atenciones}
              duenos={owners.duenos}
              mascotas={pets.mascotas}
              loading={attentionList.loading}
              error={
                attentionList.error instanceof Error
                  ? attentionList.error.message
                  : attentionList.error
                    ? 'No fue posible cargar las atenciones.'
                    : null
              }
              onRetry={() => void attentionList.reload()}
              onChangeStatus={requestStatusChange}
              onRetryNotification={retryNotification}
            />
          )}

          {activeView === 'analytics' && (
            <DashboardAnalytics
              atenciones={attentionList.atenciones}
              duenos={owners.duenos}
              mascotas={pets.mascotas}
            />
          )}
        </div>
      </main>
      <Footer />
      <ToastContainer
        toasts={notifications.toasts}
        onDismiss={notifications.dismiss}
      />
      {pendingTransition && (
        <StatusUpdateModal
          attention={pendingTransition.attention}
          nextState={pendingTransition.nextState}
          submitting={transitionAction.loading}
          onClose={() => {
            if (!transitionAction.loading) setPendingTransition(null);
          }}
          onConfirm={confirmStatusChange}
        />
      )}
    </div>
  );
}
