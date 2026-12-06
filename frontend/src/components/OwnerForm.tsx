import { useState, type FormEvent } from 'react';
import type { Dueno, DuenoRequest } from '../types/dueno';
import { useAsyncAction } from '../hooks/useAsyncAction';
import Icon from './icons/Icon';
import styles from './OwnerForm.module.css';

interface OwnerFormProps {
  onSubmit: (owner: DuenoRequest) => Promise<Dueno | void>;
  onCreated?: (owner: Dueno) => void;
}

type OwnerField = keyof DuenoRequest;
type TouchedFields = Record<OwnerField, boolean>;

const EMPTY_VALUES: DuenoRequest = {
  nombre: '',
  correo: '',
  telefono: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: DuenoRequest): Partial<Record<OwnerField, string>> {
  const errors: Partial<Record<OwnerField, string>> = {};
  if (!values.nombre.trim()) errors.nombre = 'Ingresa el nombre del dueño.';
  if (!EMAIL_PATTERN.test(values.correo.trim())) {
    errors.correo = 'Ingresa un correo electrónico válido.';
  }
  if (!values.telefono.trim()) errors.telefono = 'Ingresa un teléfono.';
  return errors;
}

export default function OwnerForm({ onSubmit, onCreated }: OwnerFormProps) {
  const [values, setValues] = useState(EMPTY_VALUES);
  const [touched, setTouched] = useState<TouchedFields>({
    nombre: false,
    correo: false,
    telefono: false,
  });
  const action = useAsyncAction();
  const errors = validate(values);

  function update(field: OwnerField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched({ nombre: true, correo: true, telefono: true });
    if (Object.keys(validate(values)).length > 0) return;

    const result = await action.run(() =>
      onSubmit({
        nombre: values.nombre.trim(),
        correo: values.correo.trim(),
        telefono: values.telefono.trim(),
      }),
    );
    if (result.ok) {
      setValues(EMPTY_VALUES);
      setTouched({ nombre: false, correo: false, telefono: false });
      if (result.value) onCreated?.(result.value);
    }
  }

  const serverError =
    action.error instanceof Error
      ? action.error.message
      : action.error
        ? 'No fue posible registrar el dueño.'
        : null;

  return (
    <section className={styles.card} aria-labelledby="owner-form-title">
      <div className={styles.heading}>
        <span className={styles.step}>
          <Icon name="owner" size={20} />
        </span>
        <div>
          <h2 id="owner-form-title">Registrar dueño</h2>
          <p>Datos de contacto para la atención y notificaciones.</p>
        </div>
      </div>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <label className={styles.field} htmlFor="owner-name">
          Nombre completo
          <input
            id="owner-name"
            autoComplete="name"
            value={values.nombre}
            onChange={(event) => update('nombre', event.target.value)}
            onBlur={() => setTouched((current) => ({ ...current, nombre: true }))}
            aria-invalid={Boolean(touched.nombre && errors.nombre)}
            aria-describedby={touched.nombre && errors.nombre ? 'owner-name-error' : undefined}
            required
          />
          {touched.nombre && errors.nombre && (
            <span className={styles.fieldError} id="owner-name-error">
              {errors.nombre}
            </span>
          )}
        </label>
        <label className={styles.field} htmlFor="owner-email">
          Correo electrónico
          <input
            id="owner-email"
            type="email"
            autoComplete="email"
            value={values.correo}
            onChange={(event) => update('correo', event.target.value)}
            onBlur={() => setTouched((current) => ({ ...current, correo: true }))}
            aria-invalid={Boolean(touched.correo && errors.correo)}
            aria-describedby={
              touched.correo && errors.correo ? 'owner-email-error' : undefined
            }
            required
          />
          {touched.correo && errors.correo && (
            <span className={styles.fieldError} id="owner-email-error">
              {errors.correo}
            </span>
          )}
        </label>
        <label className={styles.field} htmlFor="owner-phone">
          Teléfono
          <input
            id="owner-phone"
            type="tel"
            autoComplete="tel"
            value={values.telefono}
            onChange={(event) => update('telefono', event.target.value)}
            onBlur={() => setTouched((current) => ({ ...current, telefono: true }))}
            aria-invalid={Boolean(touched.telefono && errors.telefono)}
            aria-describedby={
              touched.telefono && errors.telefono ? 'owner-phone-error' : undefined
            }
            required
          />
          {touched.telefono && errors.telefono && (
            <span className={styles.fieldError} id="owner-phone-error">
              {errors.telefono}
            </span>
          )}
        </label>
        {serverError && (
          <p className={styles.serverError} role="alert">
            {serverError}
          </p>
        )}
        <button className={styles.submit} type="submit" disabled={action.loading}>
          <Icon name="plus" size={16} />
          {action.loading ? 'Guardando…' : 'Guardar dueño'}
        </button>
      </form>
    </section>
  );
}
