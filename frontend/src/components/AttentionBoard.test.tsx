import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AttentionBoard from './AttentionBoard';
import type { Atencion } from '../types/atencion';
import type { Dueno } from '../types/dueno';
import type { Mascota } from '../types/mascota';

const duenos: Dueno[] = [
  {
    id: 1,
    nombre: 'Ana Ruiz',
    correo: 'ana@example.com',
    telefono: '3105551234',
    creadoEn: '2026-12-01T10:00:00Z',
  },
  {
    id: 2,
    nombre: 'Carlos Díaz',
    correo: 'carlos@example.com',
    telefono: '3001234567',
    creadoEn: '2026-12-01T10:00:00Z',
  },
  {
    id: 3,
    nombre: 'Elena Paz',
    correo: 'elena@example.com',
    telefono: '3205551111',
    creadoEn: '2026-12-01T10:00:00Z',
  },
];

const mascotas: Mascota[] = [
  {
    id: 12,
    nombre: 'Max',
    especie: 'PERRO',
    raza: null,
    pesoKg: null,
    notasCuidado: null,
    duenoId: 1,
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
    duenoId: 2,
    duenoNombre: 'Carlos Díaz',
    duenoCorreo: 'carlos@example.com',
  },
  {
    id: 14,
    nombre: 'Nina',
    especie: 'OTRO',
    raza: null,
    pesoKg: null,
    notasCuidado: null,
    duenoId: 3,
    duenoNombre: 'Elena Paz',
    duenoCorreo: 'elena@example.com',
  },
];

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
  {
    id: 103,
    mascotaId: 14,
    mascotaNombre: 'Lola',
    duenoNombre: 'Ana Ruiz',
    duenoCorreo: 'ana@example.com',
    tipoServicio: 'DESPARASITACION',
    estado: 'CANCELADA',
    notasServicio: null,
    notificacionEnviada: true,
    fechaIngreso: '2026-12-02T12:30:00Z',
    fechaActualizacion: '2026-12-02T12:45:00Z',
  },
];

describe('AttentionBoard', () => {
  function renderBoard() {
    return render(
      <AttentionBoard
        atenciones={attentionList}
        duenos={duenos}
        mascotas={mascotas}
        loading={false}
        error={null}
        onRetry={vi.fn()}
        onChangeStatus={vi.fn()}
      />,
    );
  }

  it('muestra las cuatro columnas del flujo en la vista conjunta', () => {
    renderBoard();

    expect(screen.getByRole('region', { name: 'En atención' })).toHaveTextContent(
      'Max',
    );
    expect(
      screen.getByRole('region', { name: 'Lista para recoger' }),
    ).toHaveTextContent('Luna');
    expect(screen.getByRole('region', { name: 'Entregadas' })).toHaveTextContent(
      'Nina',
    );
    expect(screen.getByRole('region', { name: 'Canceladas' })).toHaveTextContent(
      'Lola',
    );
  });

  it('enfoca una sola categoría con las pestañas', () => {
    renderBoard();

    fireEvent.click(screen.getByRole('tab', { name: 'Lista para recoger' }));

    expect(screen.getByText('Luna')).toBeInTheDocument();
    expect(screen.queryByText('Max')).not.toBeInTheDocument();
    expect(screen.queryByText('Nina')).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Canceladas' })).not.toBeInTheDocument();
  });

  it('busca en vivo por mascota, dueño o servicio sin distinguir tildes', () => {
    renderBoard();
    const search = screen.getByRole('searchbox', {
      name: 'Buscar por mascota, dueño o servicio',
    });

    fireEvent.change(search, { target: { value: 'diaz' } });
    expect(screen.getByText('Luna')).toBeInTheDocument();
    expect(screen.queryByText('Max')).not.toBeInTheDocument();

    fireEvent.change(search, { target: { value: 'banO' } });
    expect(screen.getByText('Max')).toBeInTheDocument();
    expect(screen.queryByText('Luna')).not.toBeInTheDocument();

    fireEvent.change(search, { target: { value: 'nina' } });
    fireEvent.click(screen.getByRole('tab', { name: 'Entregadas' }));
    expect(screen.getByText('Nina')).toBeInTheDocument();
    expect(screen.queryByText('Max')).not.toBeInTheDocument();
  });
});
