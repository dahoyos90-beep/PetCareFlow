import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import StatusUpdateModal from './StatusUpdateModal';
import type { Atencion } from '../types/atencion';

const attention: Atencion = {
  id: 100,
  mascotaId: 12,
  mascotaNombre: 'Max',
  duenoNombre: 'Ana Ruiz',
  duenoCorreo: 'ana@example.com',
  tipoServicio: 'BANO_Y_CORTE',
  estado: 'EN_ATENCION',
  notasServicio: null,
  notificacionEnviada: true,
  fechaIngreso: '2026-12-02T10:00:00Z',
  fechaActualizacion: '2026-12-02T10:00:00Z',
};

describe('StatusUpdateModal', () => {
  it('confirma explícitamente antes de cancelar una atención', () => {
    const onClose = vi.fn();
    render(
      <StatusUpdateModal
        attention={attention}
        nextState="CANCELADA"
        submitting={false}
        onClose={onClose}
        onConfirm={vi.fn().mockResolvedValue(true)}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Confirmar cancelación' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/no podrá reabrirse/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Confirmar cancelación' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Volver' }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
