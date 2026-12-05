import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import PetForm from './PetForm';
import type { Dueno } from '../types/dueno';
import type { MascotaRequest } from '../types/mascota';

const owners: Dueno[] = [
  {
    id: 7,
    nombre: 'Zulu Ruiz',
    correo: 'ana@example.com',
    telefono: '3001234567',
    creadoEn: '2026-12-01T10:00:00Z',
  },
  {
    id: 8,
    nombre: 'Ángela Ruiz',
    correo: 'angela@example.com',
    telefono: '3115550100',
    creadoEn: '2026-12-01T10:00:00Z',
  },
];

describe('PetForm', () => {
  it('exige un dueño existente y ofrece los dueños cargados', () => {
    render(
      <PetForm
        duenos={owners}
        onSubmit={vi.fn(async (_pet: MascotaRequest) => undefined)}
      />,
    );

    expect(screen.getByRole('option', { name: 'Zulu Ruiz' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Guardar mascota' }));

    expect(screen.getByText('Selecciona un dueño registrado.')).toBeInTheDocument();
  });

  it('ordena y filtra dueños por nombre, correo o teléfono sin distinguir tildes', () => {
    render(
      <PetForm
        duenos={owners}
        onSubmit={vi.fn(async (_pet: MascotaRequest) => undefined)}
      />,
    );

    const options = screen.getAllByRole('option').map((option) => option.textContent);
    expect(options).toEqual(['Selecciona un dueño', 'Ángela Ruiz', 'Zulu Ruiz']);

    fireEvent.change(screen.getByRole('searchbox', {
      name: 'Buscar dueño por nombre, correo o teléfono',
    }), { target: { value: '3115550100' } });
    expect(screen.getByRole('option', { name: 'Ángela Ruiz' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Zulu Ruiz' })).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole('searchbox', {
      name: 'Buscar dueño por nombre, correo o teléfono',
    }), { target: { value: 'angela@' } });
    expect(screen.getByRole('option', { name: 'Ángela Ruiz' })).toBeInTheDocument();
  });

  it('envía la mascota vinculada al ID seleccionado', async () => {
    const onSubmit = vi.fn(async (_pet: MascotaRequest) => undefined);
    render(<PetForm duenos={owners} onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText('Dueño'), { target: { value: '7' } });
    fireEvent.change(screen.getByLabelText('Nombre de la mascota'), {
      target: { value: 'Max' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Gato' }));
    fireEvent.change(screen.getByLabelText(/Raza/), {
      target: { value: 'Beagle' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Guardar mascota' }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        nombre: 'Max',
        especie: 'GATO',
        duenoId: 7,
        raza: 'Beagle',
      }),
    );
  });
});
