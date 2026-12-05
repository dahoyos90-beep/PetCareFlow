import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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
