import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AttentionForm from './AttentionForm';
import type { AtencionRequest } from '../types/atencion';
import type { Mascota } from '../types/mascota';

const pets: Mascota[] = [
  {
    id: 12,
    nombre: 'Max',
    especie: 'PERRO',
    raza: 'Beagle',
    pesoKg: 12.5,
    notasCuidado: null,
    duenoId: 7,
    duenoNombre: 'Ana Ruiz',
    duenoCorreo: 'ana@example.com',
  },
  {
    id: 13,
    nombre: 'Luna',
    especie: 'GATO',
    raza: null,
    pesoKg: null,
    notasCuidado: null,
    duenoId: 8,
    duenoNombre: 'Carlos Díaz',
    duenoCorreo: 'carlos@example.com',
  },
];

describe('AttentionForm', () => {
  it('requiere seleccionar una mascota existente', () => {
    render(
      <AttentionForm
        mascotas={pets}
        onSubmit={vi.fn(async (_attention: AtencionRequest) => undefined)}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Crear atención' }));

    expect(screen.getByText('Selecciona una mascota.')).toBeInTheDocument();
  });

  it('ordena y filtra mascotas por nombre o dueño', () => {
    render(
      <AttentionForm
        mascotas={pets}
        onSubmit={vi.fn(async (_attention: AtencionRequest) => undefined)}
      />,
    );

    const options = within(screen.getByRole('combobox', { name: 'Mascota' }))
      .getAllByRole('option')
      .map((option) => option.textContent);
    expect(options).toEqual([
      'Selecciona una mascota',
      'Luna · Carlos Díaz',
      'Max · Ana Ruiz',
    ]);

    fireEvent.change(screen.getByRole('searchbox', {
      name: 'Buscar mascota por nombre o dueño',
    }), { target: { value: 'diaz' } });
    expect(screen.getByRole('option', { name: 'Luna · Carlos Díaz' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Max · Ana Ruiz' })).not.toBeInTheDocument();
  });

  it('crea una atención con el servicio y notas seleccionados', async () => {
    const onSubmit = vi.fn(async (_attention: AtencionRequest) => undefined);
    render(<AttentionForm mascotas={pets} onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText('Mascota'), {
      target: { value: '12' },
    });
    fireEvent.change(screen.getByLabelText('Tipo de servicio'), {
      target: { value: 'CONSULTA_GENERAL' },
    });
    fireEvent.change(screen.getByLabelText('Notas de ingreso (opcional)'), {
      target: { value: 'Revisión de rutina' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Crear atención' }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        mascotaId: 12,
        tipoServicio: 'CONSULTA_GENERAL',
        notasServicio: 'Revisión de rutina',
      }),
    );
  });
});
