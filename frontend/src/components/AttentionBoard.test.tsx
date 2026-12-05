import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AttentionBoard from './AttentionBoard';
import type { Atencion } from '../types/atencion';

const attentionList: Atencion[] = [
  {
    id: 100,
    mascotaId: 12,
    mascotaNombre: 'Max',
    duenoNombre: 'Ana Ruiz',
    duenoCorreo: 'ana@example.com',
    tipoServicio: 'BANO_Y_CORTE',
    estado: 'EN_ATENCION',
    notasServicio: null,
    notificacionEnviada: true,
    fechaIngreso: '2026-12-01T20:10:00Z',
    fechaActualizacion: '2026-12-01T20:10:00Z',
  },
  {
    id: 101,
    mascotaId: 13,
    mascotaNombre: 'Luna',
    duenoNombre: 'Carlos Díaz',
    duenoCorreo: 'carlos@example.com',
    tipoServicio: 'GUARDERIA_DIA',
    estado: 'LISTA_PARA_RECOGER',
    notasServicio: null,
    notificacionEnviada: true,
    fechaIngreso: '2026-12-02T09:30:00Z',
    fechaActualizacion: '2026-12-02T10:30:00Z',
  },
  {
    id: 102,
    mascotaId: 14,
    mascotaNombre: 'Nina',
    duenoNombre: 'Elena Paz',
    duenoCorreo: 'elena@example.com',
    tipoServicio: 'CONSULTA_GENERAL',
    estado: 'ENTREGADA',
    notasServicio: null,
    notificacionEnviada: true,
    fechaIngreso: '2026-12-02T08:30:00Z',
    fechaActualizacion: '2026-12-02T11:30:00Z',
  },
];

describe('AttentionBoard', () => {
  it('agrupa las atenciones en las tres columnas del flujo', () => {
    render(
      <AttentionBoard
        atenciones={attentionList}
        loading={false}
        error={null}
        onRetry={vi.fn()}
        onChangeStatus={vi.fn()}
      />,
    );

    expect(screen.getByRole('region', { name: 'En atención' })).toHaveTextContent(
      'Max',
    );
    expect(
      screen.getByRole('region', { name: 'Lista para recoger' }),
    ).toHaveTextContent('Luna');
    expect(screen.getByRole('region', { name: 'Entregadas' })).toHaveTextContent(
      'Nina',
    );
  });

  it('filtra las tarjetas por estado seleccionado', () => {
    render(
      <AttentionBoard
        atenciones={attentionList}
        loading={false}
        error={null}
        onRetry={vi.fn()}
        onChangeStatus={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText('Filtrar por estado'), {
      target: { value: 'LISTA_PARA_RECOGER' },
    });

    expect(screen.getByText('Luna')).toBeInTheDocument();
    expect(screen.queryByText('Max')).not.toBeInTheDocument();
    expect(screen.queryByText('Nina')).not.toBeInTheDocument();
  });
});
