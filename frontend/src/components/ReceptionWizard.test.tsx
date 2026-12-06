import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ReceptionWizard from './ReceptionWizard';
import type { Atencion } from '../types/atencion';
import type { Dueno } from '../types/dueno';
import type { Mascota } from '../types/mascota';

const owner: Dueno = {
  id: 1,
  nombre: 'Ana Ruiz',
  correo: 'ana@example.com',
  telefono: '3105551234',
  creadoEn: '2026-12-05T10:00:00Z',
};

const pet: Mascota = {
  id: 12,
  nombre: 'Max',
  especie: 'PERRO',
  raza: 'Beagle',
  pesoKg: 12.5,
  notasCuidado: null,
  duenoId: owner.id,
  duenoNombre: owner.nombre,
  duenoCorreo: owner.correo,
};

const createdAttention: Atencion = {
  id: 40,
  mascotaId: pet.id,
  mascotaNombre: pet.nombre,
  duenoNombre: owner.nombre,
  duenoCorreo: owner.correo,
  tipoServicio: 'BANO_Y_CORTE',
  estado: 'EN_ATENCION',
  notasServicio: null,
  notificacionEnviada: true,
  fechaIngreso: '2026-12-05T11:00:00Z',
  fechaActualizacion: '2026-12-05T11:00:00Z',
};

function renderWizard({
  duenos = [owner],
  mascotas = [pet],
  atenciones = [],
  onCreateOwner = vi.fn(async () => owner),
  onCreatePet = vi.fn(async () => pet),
  onCreateAttention = vi.fn(async () => createdAttention),
  onComplete = vi.fn(),
}: {
  duenos?: Dueno[];
  mascotas?: Mascota[];
  atenciones?: Atencion[];
  onCreateOwner?: (data: { nombre: string; correo: string; telefono: string }) => Promise<Dueno>;
  onCreatePet?: (data: {
    nombre: string;
    especie: Mascota['especie'];
    duenoId: number;
    raza?: string;
    pesoKg?: number;
    notasCuidado?: string;
  }) => Promise<Mascota>;
  onCreateAttention?: (data: {
    mascotaId: number;
    tipoServicio: Atencion['tipoServicio'];
    notasServicio?: string;
  }) => Promise<Atencion>;
  onComplete?: () => void;
} = {}) {
  render(
    <ReceptionWizard
      atenciones={atenciones}
      duenos={duenos}
      duenosLoading={false}
      mascotas={mascotas}
      mascotasLoading={false}
      onCreateAttention={onCreateAttention}
      onCreateOwner={onCreateOwner}
      onCreatePet={onCreatePet}
      onComplete={onComplete}
    />,
  );
  return { onCreateOwner, onCreatePet, onCreateAttention, onComplete };
}

describe('ReceptionWizard', () => {
  it('completes the owner, pet and service steps and enters the board', async () => {
    const { onCreateAttention, onComplete } = renderWizard();

    fireEvent.change(screen.getByRole('searchbox', { name: /Buscar dueño/i }), {
      target: { value: '3105551234' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Ana Ruiz/i }));
    expect(screen.getByRole('heading', { name: 'Selecciona o registra la mascota' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Max/i }));
    expect(screen.getByRole('heading', { name: 'Detalles del servicio' })).toBeInTheDocument();
    expect(screen.getByText('Ana Ruiz')).toBeInTheDocument();
    expect(screen.getByText('Max')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Tipo de servicio'), {
      target: { value: 'CONSULTA_GENERAL' },
    });
    fireEvent.change(screen.getByLabelText('Notas de ingreso (opcional)'), {
      target: { value: 'Revisión anual' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar e ingresar al tablero' }));

    await waitFor(() => {
      expect(onCreateAttention).toHaveBeenCalledWith({
        mascotaId: pet.id,
        tipoServicio: 'CONSULTA_GENERAL',
        notasServicio: 'Revisión anual',
      });
      expect(onComplete).toHaveBeenCalledOnce();
    });
  });

  it('selects a newly created owner and advances to pet selection', async () => {
    const newOwner = { ...owner, id: 2, nombre: 'Luis Mora', correo: 'luis@example.com' };
    const onCreateOwner = vi.fn(async () => newOwner);
    renderWizard({ duenos: [], mascotas: [], onCreateOwner });

    fireEvent.click(screen.getByRole('button', { name: /Nuevo dueño/i }));
    fireEvent.change(screen.getByLabelText('Nombre completo'), {
      target: { value: newOwner.nombre },
    });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: newOwner.correo },
    });
    fireEvent.change(screen.getByLabelText('Teléfono'), {
      target: { value: newOwner.telefono },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar dueño' }));

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Selecciona o registra la mascota' })).toBeInTheDocument(),
    );
    expect(onCreateOwner).toHaveBeenCalledWith({
      nombre: newOwner.nombre,
      correo: newOwner.correo,
      telefono: newOwner.telefono,
    });
  });

  it('creates a pet linked to the selected owner and selects it', async () => {
    const onCreatePet = vi.fn(async () => pet);
    renderWizard({ mascotas: [], onCreatePet });

    fireEvent.click(screen.getByRole('button', { name: /Ana Ruiz/i }));
    fireEvent.click(screen.getByRole('button', { name: /Nueva mascota/i }));
    fireEvent.change(screen.getByLabelText('Nombre de la mascota'), {
      target: { value: pet.nombre },
    });
    fireEvent.change(screen.getByLabelText(/Raza/), {
      target: { value: pet.raza ?? '' },
    });
    fireEvent.change(screen.getByLabelText(/Peso/), {
      target: { value: String(pet.pesoKg ?? '') },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar mascota' }));

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Detalles del servicio' })).toBeInTheDocument(),
    );
    expect(onCreatePet).toHaveBeenCalledWith({
      nombre: pet.nombre,
      especie: 'PERRO',
      duenoId: owner.id,
      raza: 'Beagle',
      pesoKg: 12.5,
    });
  });

  it('shows only the three most recent arrivals in descending order', () => {
    const arrivals = ['Más reciente', 'Segundo', 'Tercero', 'Antiguo'].map(
      (mascotaNombre, index) => ({
        ...createdAttention,
        id: index + 1,
        mascotaNombre,
        fechaIngreso: new Date(2026, 11, 5 - index, 10).toISOString(),
      }),
    );
    renderWizard({ atenciones: arrivals });

    const recent = screen.getByRole('complementary', { name: 'Ingresos recientes' });
    expect(recent.querySelectorAll('li')).toHaveLength(3);
    expect(within(recent).getByText('Más reciente')).toBeInTheDocument();
    expect(within(recent).queryByText('Antiguo')).not.toBeInTheDocument();
  });
});
