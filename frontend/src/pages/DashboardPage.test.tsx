import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DashboardPage from './DashboardPage';

vi.mock('../hooks/useDuenos', () => ({
  useDuenos: () => ({
    duenos: [],
    loading: false,
    error: null,
    reload: vi.fn(),
  }),
}));

vi.mock('../hooks/useMascotas', () => ({
  useMascotas: () => ({
    mascotas: [],
    loading: false,
    error: null,
    reload: vi.fn(),
  }),
}));

vi.mock('../hooks/useAtenciones', () => ({
  useAtenciones: () => ({
    atenciones: [],
    setAtenciones: vi.fn(),
    loading: false,
    error: null,
    reload: vi.fn(),
  }),
}));

vi.mock('../hooks/useToast', () => ({
  useToast: () => ({
    toasts: [],
    success: vi.fn(),
    error: vi.fn(),
    dismiss: vi.fn(),
  }),
}));

describe('DashboardPage navigation', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('shows only the active view and exposes the theme toggle in the header', () => {
    render(<DashboardPage />);

    expect(screen.getByText('GESTIÓN DIARIA')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Hola, equipo' })).toBeInTheDocument();
    expect(screen.getByText('atenciones en seguimiento')).toBeInTheDocument();
    expect(within(screen.getByLabelText('Resumen del tablero')).getByText('0')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '¿Quién trae la mascota?' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Tablero de atenciones' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Tablero operativo' }));
    expect(screen.getByText('GESTIÓN DIARIA')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Hola, equipo' })).toBeInTheDocument();
    expect(screen.getByText('atenciones en seguimiento')).toBeInTheDocument();
    expect(within(screen.getByLabelText('Resumen del tablero')).getByText('0')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tablero de atenciones' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: '¿Quién trae la mascota?' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Analítica y métricas' }));
    expect(screen.getByText('GESTIÓN DIARIA')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Hola, equipo' })).toBeInTheDocument();
    expect(screen.getByText('atenciones en seguimiento')).toBeInTheDocument();
    expect(within(screen.getByLabelText('Resumen del tablero')).getByText('0')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Analítica del centro' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cambiar a modo claro' }));
    expect(screen.getByRole('button', { name: 'Cambiar a modo oscuro' })).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('light');
  });
});
