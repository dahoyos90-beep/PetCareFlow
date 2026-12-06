import { useMemo, useState, type FormEvent } from 'react';
import type { Mascota, MascotaRequest, Especie } from '../types/mascota';
import type { Dueno } from '../types/dueno';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { normalizeSearchValue } from '../utils/analytics';
import EmptyState from './EmptyState';
import Icon, { type IconName } from './icons/Icon';
import styles from './PetForm.module.css';

interface PetFormProps {
  duenos: Dueno[];
  loading?: boolean;
  initialDueno?: Dueno;
  onSubmit: (pet: MascotaRequest) => Promise<Mascota | void>;
  onCreated?: (pet: Mascota) => void;
}

interface PetValues {
  nombre: string;
  especie: Especie;
  raza: string;
  pesoKg: string;
  notasCuidado: string;
  duenoId: string;
}

type PetField = keyof PetValues;

const SPECIES_OPTIONS: Array<{
  value: Especie;
  label: string;
  icon: IconName;
}> = [
  { value: 'PERRO', label: 'Perro', icon: 'dog' },
  { value: 'GATO', label: 'Gato', icon: 'cat' },
  { value: 'OTRO', label: 'Otro', icon: 'other' },
];

const EMPTY_VALUES: PetValues = {
  nombre: '',
  especie: 'PERRO',
  raza: '',
  pesoKg: '',
  notasCuidado: '',
  duenoId: '',
};

export default function PetForm({
  duenos,
  loading = false,
  initialDueno,
  onSubmit,
  onCreated,
}: PetFormProps) {
  const [values, setValues] = useState<PetValues>(() => ({
    ...EMPTY_VALUES,
    duenoId: initialDueno ? String(initialDueno.id) : '',
  }));
  const [touched, setTouched] = useState<Partial<Record<PetField, boolean>>>({});
  const [ownerQuery, setOwnerQuery] = useState('');
  const action = useAsyncAction();
  const normalizedOwnerQuery = normalizeSearchValue(ownerQuery);
  const filteredDuenos = useMemo(
    () =>
      [...duenos]
        .sort(
          (left, right) =>
            left.nombre.localeCompare(right.nombre, 'es', {
              sensitivity: 'base',
            }) || left.id - right.id,
        )
        .filter((dueno) =>
          normalizeSearchValue(
            [dueno.nombre, dueno.correo, dueno.telefono].join(' '),
          ).includes(normalizedOwnerQuery),
        ),
    [duenos, normalizedOwnerQuery],
  );
  const errors: Partial<Record<PetField, string>> = {};

  if (!values.nombre.trim()) errors.nombre = 'Ingresa el nombre de la mascota.';
  const selectedDuenoId = initialDueno ? String(initialDueno.id) : values.duenoId;
  if (!selectedDuenoId || !duenos.some((dueno) => dueno.id === Number(selectedDuenoId))) {
    errors.duenoId = 'Selecciona un dueño registrado.';
  }
  if (values.pesoKg && (!Number.isFinite(Number(values.pesoKg)) || Number(values.pesoKg) <= 0)) {
    errors.pesoKg = 'El peso debe ser mayor que 0 kg.';
  }

  function update(field: PetField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function blur(field: PetField) {
    setTouched((current) => ({ ...current, [field]: true }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched({
      nombre: true,
      especie: true,
      raza: true,
      pesoKg: true,
      notasCuidado: true,
      duenoId: true,
    });
    if (Object.keys(errors).length > 0) return;

    const request: MascotaRequest = {
      nombre: values.nombre.trim(),
      especie: values.especie,
      duenoId: Number(selectedDuenoId),
      ...(values.raza.trim() ? { raza: values.raza.trim() } : {}),
      ...(values.pesoKg ? { pesoKg: Number(values.pesoKg) } : {}),
      ...(values.notasCuidado.trim()
        ? { notasCuidado: values.notasCuidado.trim() }
        : {}),
    };
    const result = await action.run(() => onSubmit(request));
    if (result.ok) {
      setValues({
        ...EMPTY_VALUES,
        duenoId: initialDueno ? String(initialDueno.id) : '',
      });
      setTouched({});
      if (result.value) onCreated?.(result.value);
    }
  }

  const serverError =
    action.error instanceof Error
      ? action.error.message
      : action.error
        ? 'No fue posible registrar la mascota.'
        : null;

  return (
    <section className={styles.card} aria-labelledby="pet-form-title">
      <div className={styles.heading}>
        <span className={styles.step}>
          <Icon name="paw" size={20} />
        </span>
        <div>
          <h2 id="pet-form-title">Registrar mascota</h2>
          <p>Vincula la ficha de cuidado con su dueño.</p>
        </div>
      </div>
      {loading ? (
        <p role="status">Cargando dueños…</p>
      ) : duenos.length === 0 ? (
        <EmptyState
          title="Primero registra un dueño"
          message="La mascota debe estar vinculada a un dueño existente."
        />
      ) : (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {initialDueno ? (
            <p className={styles.selectedOwner}>
              Responsable: <strong>{initialDueno.nombre}</strong>
            </p>
          ) : (
            <>
              <label className={styles.field} htmlFor="pet-owner-search">
                Buscar dueño
                <input
                  id="pet-owner-search"
                  type="search"
                  aria-label="Buscar dueño por nombre, correo o teléfono"
                  placeholder="Nombre, correo o teléfono"
                  value={ownerQuery}
                  onChange={(event) => {
                    setOwnerQuery(event.target.value);
                    setValues((current) => ({ ...current, duenoId: '' }));
                  }}
                />
              </label>
              <label className={styles.field} htmlFor="pet-owner">
                Dueño
                <select
                  id="pet-owner"
                  value={values.duenoId}
                  onChange={(event) => update('duenoId', event.target.value)}
                  onBlur={() => blur('duenoId')}
                  aria-invalid={Boolean(touched.duenoId && errors.duenoId)}
                  required
                >
                  <option value="">Selecciona un dueño</option>
                  {filteredDuenos.map((dueno) => (
                    <option key={dueno.id} value={dueno.id}>
                      {dueno.nombre}
                    </option>
                  ))}
                </select>
                {filteredDuenos.length === 0 && (
                  <span role="status">No hay dueños que coincidan con la búsqueda.</span>
                )}
                {touched.duenoId && errors.duenoId && (
                  <span className={styles.fieldError}>{errors.duenoId}</span>
                )}
              </label>
            </>
          )}
          <label className={styles.field} htmlFor="pet-name">
            Nombre de la mascota
            <input
              id="pet-name"
              value={values.nombre}
              onChange={(event) => update('nombre', event.target.value)}
              onBlur={() => blur('nombre')}
              aria-invalid={Boolean(touched.nombre && errors.nombre)}
              required
            />
            {touched.nombre && errors.nombre && (
              <span className={styles.fieldError}>{errors.nombre}</span>
            )}
          </label>
          <fieldset className={styles.speciesField}>
            <legend>Especie</legend>
            <div className={styles.speciesOptions}>
              {SPECIES_OPTIONS.map((species) => (
                <button
                  aria-pressed={values.especie === species.value}
                  className={
                    values.especie === species.value
                      ? styles.speciesOptionSelected
                      : styles.speciesOption
                  }
                  key={species.value}
                  onClick={() => update('especie', species.value)}
                  type="button"
                >
                  <Icon name={species.icon} size={19} />
                  {species.label}
                </button>
              ))}
            </div>
          </fieldset>
          <div className={styles.row}>
            <label className={styles.field} htmlFor="pet-breed">
              Raza <span>(opcional)</span>
              <input
                id="pet-breed"
                value={values.raza}
                onChange={(event) => update('raza', event.target.value)}
                onBlur={() => blur('raza')}
              />
            </label>
            <label className={styles.field} htmlFor="pet-weight">
              Peso (kg) <span>(opcional)</span>
              <input
                id="pet-weight"
                type="number"
                min="0.1"
                step="0.1"
                value={values.pesoKg}
                onChange={(event) => update('pesoKg', event.target.value)}
                onBlur={() => blur('pesoKg')}
                aria-invalid={Boolean(touched.pesoKg && errors.pesoKg)}
              />
              {touched.pesoKg && errors.pesoKg && (
                <span className={styles.fieldError}>{errors.pesoKg}</span>
              )}
            </label>
          </div>
          <label className={styles.field} htmlFor="pet-care">
            Notas de cuidado <span>(opcional)</span>
            <textarea
              id="pet-care"
              rows={2}
              value={values.notasCuidado}
              onChange={(event) => update('notasCuidado', event.target.value)}
              onBlur={() => blur('notasCuidado')}
            />
          </label>
          {serverError && (
            <p className={styles.serverError} role="alert">
              {serverError}
            </p>
          )}
          <button className={styles.submit} type="submit" disabled={action.loading}>
            <Icon name="plus" size={16} />
            {action.loading ? 'Guardando…' : 'Guardar mascota'}
          </button>
        </form>
      )}
    </section>
  );
}
