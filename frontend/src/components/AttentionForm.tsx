import { useMemo, useState, type FormEvent } from 'react';
import type { AtencionRequest, TipoServicio } from '../types/atencion';
import type { Mascota } from '../types/mascota';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { normalizeSearchValue } from '../utils/analytics';
import EmptyState from './EmptyState';
import Icon from './icons/Icon';
import styles from './AttentionForm.module.css';

interface AttentionFormProps {
  mascotas: Mascota[];
  loading?: boolean;
  onSubmit: (attention: AtencionRequest) => Promise<void>;
}

export default function AttentionForm({
  mascotas,
  loading = false,
  onSubmit,
}: AttentionFormProps) {
  const [mascotaId, setMascotaId] = useState('');
  const [petQuery, setPetQuery] = useState('');
  const [tipoServicio, setTipoServicio] = useState<TipoServicio>('BANO_Y_CORTE');
  const [notasServicio, setNotasServicio] = useState('');
  const [touched, setTouched] = useState(false);
  const action = useAsyncAction();
  const normalizedPetQuery = normalizeSearchValue(petQuery);
  const filteredMascotas = useMemo(
    () =>
      [...mascotas]
        .sort(
          (left, right) =>
            left.nombre.localeCompare(right.nombre, 'es', {
              sensitivity: 'base',
            }) || left.id - right.id,
        )
        .filter((mascota) =>
          normalizeSearchValue(
            [mascota.nombre, mascota.duenoNombre].join(' '),
          ).includes(normalizedPetQuery),
        ),
    [mascotas, normalizedPetQuery],
  );
  const hasMascota = mascotas.some((mascota) => mascota.id === Number(mascotaId));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched(true);
    if (!hasMascota) return;

    const result = await action.run(() =>
      onSubmit({
        mascotaId: Number(mascotaId),
        tipoServicio,
        ...(notasServicio.trim() ? { notasServicio: notasServicio.trim() } : {}),
      }),
    );
    if (result.ok) {
      setMascotaId('');
      setPetQuery('');
      setTipoServicio('BANO_Y_CORTE');
      setNotasServicio('');
      setTouched(false);
    }
  }

  const serverError =
    action.error instanceof Error
      ? action.error.message
      : action.error
        ? 'No fue posible crear la atención.'
        : null;

  return (
    <section className={styles.card} aria-labelledby="attention-form-title">
      <div className={styles.heading}>
        <span className={styles.step}>
          <Icon name="service" size={20} />
        </span>
        <div>
          <h2 id="attention-form-title">Abrir atención</h2>
          <p>Inicia el servicio y agrégalo al tablero.</p>
        </div>
      </div>
      {loading ? (
        <p role="status">Cargando mascotas…</p>
      ) : mascotas.length === 0 ? (
        <EmptyState
          title="Registra una mascota primero"
          message="Necesitas una mascota para abrir una atención."
        />
      ) : (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <label className={styles.field} htmlFor="attention-pet-search">
            Buscar mascota
            <input
              id="attention-pet-search"
              type="search"
              aria-label="Buscar mascota por nombre o dueño"
              placeholder="Nombre de mascota o dueño"
              value={petQuery}
              onChange={(event) => {
                setPetQuery(event.target.value);
                setMascotaId('');
                setTouched(false);
              }}
            />
          </label>
          <label className={styles.field} htmlFor="attention-pet">
            Mascota
            <select
              id="attention-pet"
              value={mascotaId}
              onChange={(event) => setMascotaId(event.target.value)}
              onBlur={() => setTouched(true)}
              aria-invalid={Boolean(touched && !hasMascota)}
              required
            >
              <option value="">Selecciona una mascota</option>
              {filteredMascotas.map((mascota) => (
                <option key={mascota.id} value={mascota.id}>
                  {mascota.nombre} · {mascota.duenoNombre}
                </option>
              ))}
            </select>
            {filteredMascotas.length === 0 && (
              <span role="status">No hay mascotas que coincidan con la búsqueda.</span>
            )}
            {touched && !hasMascota && (
              <span className={styles.fieldError}>Selecciona una mascota.</span>
            )}
          </label>
          <label className={styles.field} htmlFor="attention-service">
            Tipo de servicio
            <select
              id="attention-service"
              value={tipoServicio}
              onChange={(event) => setTipoServicio(event.target.value as TipoServicio)}
            >
              <option value="BANO_Y_CORTE">Baño y corte</option>
              <option value="GUARDERIA_DIA">Guardería por día</option>
              <option value="CONSULTA_GENERAL">Consulta general</option>
              <option value="DESPARASITACION">Desparasitación</option>
            </select>
          </label>
          <label className={styles.field} htmlFor="attention-notes">
            Notas de ingreso <span>(opcional)</span>
            <textarea
              id="attention-notes"
              rows={2}
              value={notasServicio}
              onChange={(event) => setNotasServicio(event.target.value)}
            />
          </label>
          {serverError && (
            <p className={styles.serverError} role="alert">
              {serverError}
            </p>
          )}
          <button className={styles.submit} type="submit" disabled={action.loading}>
            <Icon name="plus" size={16} />
            {action.loading ? 'Creando…' : 'Crear atención'}
          </button>
        </form>
      )}
    </section>
  );
}
