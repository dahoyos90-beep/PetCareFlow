import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import OwnerForm from './OwnerForm';
import type { DuenoRequest } from '../types/dueno';

function fillOwnerForm() {
  fireEvent.change(screen.getByLabelText('Nombre completo'), {
    target: { value: 'Ana Ruiz' },
  });
  fireEvent.change(screen.getByLabelText('Correo electrónico'), {
    target: { value: 'ana@example.com' },
  });
  fireEvent.change(screen.getByLabelText('Teléfono'), {
    target: { value: '3001234567' },
  });
}

describe('OwnerForm', () => {
  it('valida campos vacíos y el correo al salir del campo', () => {
    render(<OwnerForm onSubmit={vi.fn(async (_owner: DuenoRequest) => undefined)} />);

    fireEvent.blur(screen.getByLabelText('Nombre completo'));
    expect(screen.getByText('Ingresa el nombre del dueño.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'correo-invalido' },
    });
    fireEvent.blur(screen.getByLabelText('Correo electrónico'));
    expect(
      screen.getByText('Ingresa un correo electrónico válido.'),
    ).toBeInTheDocument();
  });

  it('deshabilita el envío durante la petición y registra los datos normalizados', async () => {
    let resolveRequest!: () => void;
    const onSubmit = vi.fn(
      (_owner: DuenoRequest) =>
        new Promise<void>((resolve) => {
          resolveRequest = resolve;
        }),
    );
    render(<OwnerForm onSubmit={onSubmit} />);

    fillOwnerForm();
    const submit = screen.getByRole('button', { name: 'Guardar dueño' });
    fireEvent.click(submit);

    await waitFor(() => expect(submit).toBeDisabled());
    expect(onSubmit).toHaveBeenCalledWith({
      nombre: 'Ana Ruiz',
      correo: 'ana@example.com',
      telefono: '3001234567',
    });

    resolveRequest();
    await waitFor(() => expect(submit).toBeEnabled());
  });
});
