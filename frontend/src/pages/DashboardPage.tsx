import { useState } from 'react';
import { atencionService } from '../api/atencionService';
import { duenoService } from '../api/duenoService';
import { mascotaService } from '../api/mascotaService';
import AttentionBoard from '../components/AttentionBoard';
import AttentionForm from '../components/AttentionForm';
import DashboardAnalytics from '../components/analytics/DashboardAnalytics';
import ErrorBanner from '../components/ErrorBanner';
import Footer from '../components/Footer';
import Header from '../components/Header';
import OwnerForm from '../components/OwnerForm';
import PetForm from '../components/PetForm';
import StatusUpdateModal from '../components/StatusUpdateModal';
import ToastContainer from '../components/ToastContainer';
import { useAtenciones } from '../hooks/useAtenciones';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { useDuenos } from '../hooks/useDuenos';
import { useMascotas } from '../hooks/useMascotas';
import { useToast } from '../hooks/useToast';
import type {
  Atencion,
  AtencionEstadoRequest,
  EstadoAtencion,
} from '../types/atencion';
import type { DuenoRequest } from '../types/dueno';
import type { MascotaRequest } from '../types/mascota';
import styles from './DashboardPage.module.css';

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
  const [pendingTransition, setPendingTransition] =
    useState<PendingTransition | null>(null);

  async function createOwner(owner: DuenoRequest) {
    try {
      await duenoService.crear(owner);
      await owners.reload();
      notifications.success('Dueño registrado correctamente.');
    } catch (error) {
      notifications.error(messageFrom(error));
      throw error;
    }
  }

  async function createPet(pet: MascotaRequest) {
    try {
      await mascotaService.crear(pet);
      await pets.reload();
      notifications.success('Mascota registrada correctamente.');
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
      <Header />
      <main className={styles.main}>
        <section className={styles.intro}>
          <div>
            <p className={styles.eyebrow}>GESTIÓN DIARIA</p>
            <h1>Hola, equipo</h1>
            <p className={styles.subtitle}>
              Registra pacientes y mantén cada servicio en movimiento.
            </p>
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

        <section className={styles.forms} aria-label="Registro rápido">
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
          <OwnerForm onSubmit={createOwner} />
          <PetForm
            duenos={owners.duenos}
            loading={owners.loading}
            onSubmit={createPet}
          />
          <AttentionForm
            mascotas={pets.mascotas}
            loading={pets.loading}
            onSubmit={createAttention}
          />
        </section>

        <DashboardAnalytics
          atenciones={attentionList.atenciones}
          duenos={owners.duenos}
          mascotas={pets.mascotas}
        />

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
        />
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
