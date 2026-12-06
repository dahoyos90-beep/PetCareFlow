import { useMemo, useState, type FormEvent } from 'react';
import type { Atencion, AtencionRequest, TipoServicio } from '../types/atencion';
import type { Dueno, DuenoRequest } from '../types/dueno';
import type { Mascota, MascotaRequest } from '../types/mascota';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { normalizeSearchValue } from '../utils/analytics';
import { SERVICE_LABELS, STATE_LABELS } from '../utils/attentionLabels';
import OwnerForm from './OwnerForm';
import PetForm from './PetForm';
import Icon from './icons/Icon';
import styles from './ReceptionWizard.module.css';

interface ReceptionWizardProps {
  duenos: Dueno[];
  mascotas: Mascota[];
  atenciones: Atencion[];
  duenosLoading: boolean;
  mascotasLoading: boolean;
  onCreateOwner: (owner: DuenoRequest) => Promise<Dueno>;
  onCreatePet: (pet: MascotaRequest) => Promise<Mascota>;
  onCreateAttention: (attention: AtencionRequest) => Promise<Atencion>;
  onComplete: () => void;
}

const SPECIES_LABELS = {
  PERRO: 'Perro',
  GATO: 'Gato',
  OTRO: 'Otro',
} as const;

const SERVICES: TipoServicio[] = [
  'BANO_Y_CORTE',
  'GUARDERIA_DIA',
  'CONSULTA_GENERAL',
  'DESPARASITACION',
];

function compareNames(left: string, right: string): number {
  return left.localeCompare(right, 'es', {
    sensitivity: 'base',
    numeric: true,
  });
}

function formatRecentDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Fecha no disponible'
    : new Intl.DateTimeFormat('es-CO', {
        dateStyle: 'short',
        timeStyle: 'short',
      }).format(date);
}

export default function ReceptionWizard({
  duenos,
  mascotas,
  atenciones,
  duenosLoading,
  mascotasLoading,
  onCreateOwner,
  onCreatePet,
  onCreateAttention,
  onComplete,
}: ReceptionWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [ownerQuery, setOwnerQuery] = useState('');
  const [showOwnerForm, setShowOwnerForm] = useState(false);
  const [showPetForm, setShowPetForm] = useState(false);
  const [selectedOwner, setSelectedOwner] = useState<Dueno | null>(null);
  const [selectedPet, setSelectedPet] = useState<Mascota | null>(null);
  const [tipoServicio, setTipoServicio] = useState<TipoServicio>('BANO_Y_CORTE');
  const [notasServicio, setNotasServicio] = useState('');
  const action = useAsyncAction();
  const normalizedOwnerQuery = normalizeSearchValue(ownerQuery);
  const filteredOwners = useMemo(
    () =>
      [...duenos]
        .sort(
          (left, right) =>
            compareNames(left.nombre, right.nombre) || left.id - right.id,
        )
        .filter((owner) =>
          normalizeSearchValue(
            [owner.nombre, owner.correo, owner.telefono].join(' '),
          ).includes(normalizedOwnerQuery),
        ),
    [duenos, normalizedOwnerQuery],
  );
  const ownerPets = useMemo(
    () =>
      selectedOwner
        ? mascotas
            .filter((pet) => pet.duenoId === selectedOwner.id)
            .sort(
              (left, right) =>
                compareNames(left.nombre, right.nombre) || left.id - right.id,
            )
        : [],
    [mascotas, selectedOwner],
  );
  const recentAttentions = useMemo(
    () =>
      [...atenciones]
        .sort(
          (left, right) =>
            new Date(right.fechaIngreso).getTime() -
            new Date(left.fechaIngreso).getTime(),
        )
        .slice(0, 3),
    [atenciones],
  );

  function selectOwner(owner: Dueno) {
    setSelectedOwner(owner);
    setSelectedPet(null);
    setShowOwnerForm(false);
    setOwnerQuery('');
    setStep(2);
  }

  function selectPet(pet: Mascota) {
    setSelectedPet(pet);
    setShowPetForm(false);
    setTipoServicio('BANO_Y_CORTE');
    setNotasServicio('');
    setStep(3);
  }

  async function submitAttention(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedPet) return;

    const request: AtencionRequest = {
      mascotaId: selectedPet.id,
      tipoServicio,
      ...(notasServicio.trim() ? { notasServicio: notasServicio.trim() } : {}),
    };
    const result = await action.run(() => onCreateAttention(request));
    if (result.ok) onComplete();
  }

  return (
    <section aria-labelledby="reception-title" className={styles.section}>
      <div className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>RECEPCIÓN</p>
          <h2 id="reception-title">Ingreso guiado</h2>
        </div>
        <span className={styles.progress}>Paso {step} de 3</span>
      </div>

      <ol aria-label="Pasos de recepción" className={styles.stepper}>
        {[
          '¿Quién trae la mascota?',
          'Selecciona o registra la mascota',
          'Detalles del servicio',
        ].map((title, index) => (
          <li
            aria-current={step === index + 1 ? 'step' : undefined}
            className={step === index + 1 ? styles.currentStep : ''}
            key={title}
          >
            <span>{index + 1}</span>
            {title}
          </li>
        ))}
      </ol>

      <div className={styles.content}>
        <div className={styles.flow}>
          {step === 1 && (
            <section aria-labelledby="owner-step-title" className={styles.stepPanel}>
              <div className={styles.panelHeading}>
                <span className={styles.panelIcon} aria-hidden="true">
                  <Icon name="owner" size={20} />
                </span>
                <div>
                  <h3 id="owner-step-title">¿Quién trae la mascota?</h3>
                  <p>Busca un dueño existente o registra uno nuevo.</p>
                </div>
              </div>
              <label className={styles.searchField}>
                Buscar dueño
                <input
                  aria-label="Buscar dueño por nombre, correo o teléfono"
                  onChange={(event) => setOwnerQuery(event.target.value)}
                  placeholder="Nombre, correo o teléfono"
                  type="search"
                  value={ownerQuery}
                />
              </label>
              {duenosLoading ? (
                <p className={styles.status} role="status">Cargando dueños…</p>
              ) : (
                <div aria-label="Dueños encontrados" className={styles.ownerList}>
                  {filteredOwners.map((owner) => (
                    <button
                      className={styles.ownerOption}
                      key={owner.id}
                      onClick={() => selectOwner(owner)}
                      type="button"
                    >
                      <span>
                        <strong>{owner.nombre}</strong>
                        <small>{owner.correo} · {owner.telefono}</small>
                      </span>
                      <Icon name="arrowRight" size={18} />
                    </button>
                  ))}
                  {filteredOwners.length === 0 && (
                    <p className={styles.status} role="status">
                      {duenos.length === 0
                        ? 'Aún no hay dueños registrados.'
                        : 'No hay dueños que coincidan con la búsqueda.'}
                    </p>
                  )}
                </div>
              )}
              <button
                aria-expanded={showOwnerForm}
                className={styles.secondaryButton}
                onClick={() => setShowOwnerForm((visible) => !visible)}
                type="button"
              >
                <Icon name="plus" size={16} />
                {showOwnerForm ? 'Cancelar nuevo dueño' : 'Nuevo dueño'}
              </button>
              {showOwnerForm && (
                <OwnerForm
                  onCreated={selectOwner}
                  onSubmit={onCreateOwner}
                />
              )}
            </section>
          )}

          {step === 2 && selectedOwner && (
            <section aria-labelledby="pet-step-title" className={styles.stepPanel}>
              <div className={styles.panelHeading}>
                <span className={styles.panelIcon} aria-hidden="true">
                  <Icon name="paw" size={20} />
                </span>
                <div>
                  <h3 id="pet-step-title">Selecciona o registra la mascota</h3>
                  <p>Responsable: <strong>{selectedOwner.nombre}</strong></p>
                </div>
              </div>
              {mascotasLoading ? (
                <p className={styles.status} role="status">Cargando mascotas…</p>
              ) : (
                <div className={styles.petList}>
                  {ownerPets.map((pet) => (
                    <button
                      aria-pressed={selectedPet?.id === pet.id}
                      className={styles.petOption}
                      key={pet.id}
                      onClick={() => selectPet(pet)}
                      type="button"
                    >
                      <span className={styles.petIcon} aria-hidden="true">
                        <Icon name={pet.especie === 'GATO' ? 'cat' : pet.especie === 'PERRO' ? 'dog' : 'other'} size={21} />
                      </span>
                      <span>
                        <strong>{pet.nombre}</strong>
                        <small>{SPECIES_LABELS[pet.especie]}{pet.raza ? ` · ${pet.raza}` : ''}</small>
                      </span>
                      <Icon name="arrowRight" size={18} />
                    </button>
                  ))}
                  {ownerPets.length === 0 && (
                    <p className={styles.status} role="status">
                      Este dueño todavía no tiene mascotas registradas.
                    </p>
                  )}
                </div>
              )}
              <div className={styles.stepActions}>
                <button
                  className={styles.backButton}
                  onClick={() => {
                    setShowOwnerForm(false);
                    setStep(1);
                  }}
                  type="button"
                >
                  Volver
                </button>
                <button
                  aria-expanded={showPetForm}
                  className={styles.secondaryButton}
                  onClick={() => setShowPetForm((visible) => !visible)}
                  type="button"
                >
                  <Icon name="plus" size={16} />
                  {showPetForm ? 'Cancelar nueva mascota' : 'Nueva mascota'}
                </button>
              </div>
              {showPetForm && (
                <PetForm
                  duenos={[selectedOwner]}
                  initialDueno={selectedOwner}
                  key={selectedOwner.id}
                  onCreated={selectPet}
                  onSubmit={onCreatePet}
                />
              )}
            </section>
          )}

          {step === 3 && selectedOwner && selectedPet && (
            <section aria-labelledby="service-step-title" className={styles.stepPanel}>
              <div className={styles.panelHeading}>
                <span className={styles.panelIcon} aria-hidden="true">
                  <Icon name="service" size={20} />
                </span>
                <div>
                  <h3 id="service-step-title">Detalles del servicio</h3>
                  <p>Confirma los datos antes de ingresar al tablero.</p>
                </div>
              </div>
              <div aria-label="Resumen de ingreso" className={styles.summary}>
                <span><small>Dueño</small><strong>{selectedOwner.nombre}</strong></span>
                <span><small>Mascota</small><strong>{selectedPet.nombre}</strong></span>
              </div>
              <form className={styles.serviceForm} onSubmit={submitAttention}>
                <label className={styles.searchField} htmlFor="wizard-service">
                  Tipo de servicio
                  <select
                    id="wizard-service"
                    onChange={(event) => setTipoServicio(event.target.value as TipoServicio)}
                    value={tipoServicio}
                  >
                    {SERVICES.map((service) => (
                      <option key={service} value={service}>{SERVICE_LABELS[service]}</option>
                    ))}
                  </select>
                </label>
                <label className={styles.searchField} htmlFor="wizard-notes">
                  Notas de ingreso (opcional)
                  <textarea
                    id="wizard-notes"
                    onChange={(event) => setNotasServicio(event.target.value)}
                    rows={3}
                    value={notasServicio}
                  />
                </label>
                {action.error !== null && (
                  <p className={styles.error} role="alert">
                    No fue posible crear la atención. Verifica la conexión e inténtalo de nuevo.
                  </p>
                )}
                <div className={styles.stepActions}>
                  <button
                    className={styles.backButton}
                    disabled={action.loading}
                    onClick={() => setStep(2)}
                    type="button"
                  >
                    Volver
                  </button>
                  <button
                    className={styles.confirmButton}
                    disabled={action.loading}
                    type="submit"
                  >
                    <Icon name="plus" size={16} />
                    {action.loading ? 'Ingresando…' : 'Confirmar e ingresar al tablero'}
                  </button>
                </div>
              </form>
            </section>
          )}
        </div>

        <aside aria-labelledby="recent-title" className={styles.recent}>
          <div className={styles.recentHeading}>
            <span className={styles.recentIcon} aria-hidden="true">
              <Icon name="clock" size={18} />
            </span>
            <div>
              <h3 id="recent-title">Ingresos recientes</h3>
              <p>Últimas atenciones registradas</p>
            </div>
          </div>
          {recentAttentions.length === 0 ? (
            <p className={styles.status}>Aún no hay ingresos para mostrar.</p>
          ) : (
            <ol className={styles.recentList}>
              {recentAttentions.map((attention) => (
                <li key={attention.id}>
                  <span className={styles.recentPet}>{attention.mascotaNombre}</span>
                  <span>{attention.duenoNombre}</span>
                  <span>{SERVICE_LABELS[attention.tipoServicio]}</span>
                  <small>{formatRecentDate(attention.fechaIngreso)}</small>
                  <small>{STATE_LABELS[attention.estado]} · ID #{attention.id}</small>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>
    </section>
  );
}
