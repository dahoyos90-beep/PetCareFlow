import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AttentionCard from './AttentionCard';
import type { Atencion } from '../types/atencion';

const attention: Atencion = {
  id: 100,
  mascotaId: 12,
  mascotaNombre: 'Max',
  duenoNombre: 'Ana Ruiz',
  duenoCorreo: 'ana@example.com',
  tipoServicio: 'BANO_Y_CORTE',
  estado: 'EN_ATENCION',
  notasServicio: 'Collar rojo',
  notificacionEnviada: false,
  fechaIngreso: '2026-12-01T20:10:00Z',
  fechaActualizacion: '2026-12-01T20:10:00Z',
};

describe('AttentionCard', () => {
  it('muestra alerta amarilla si falla la notificación', () => {
    render(
      <AttentionCard
        attention={attention}
        now={new Date(attention.fechaIngreso).getTime()}
        onChangeStatus={vi.fn()}
        onRetryNotification={vi.fn().mockResolvedValue(undefined)}
      />,
    );

    expect(
      screen.getByText('Notificación pendiente: el correo no pudo enviarse.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reintentar correo' })).toBeInTheDocument();
  });

  it('solicita reintentar el correo pendiente', async () => {
    const onRetryNotification = vi.fn().mockResolvedValue(undefined);
    render(
      <AttentionCard
        attention={attention}
        now={new Date(attention.fechaIngreso).getTime()}
        onChangeStatus={vi.fn()}
        onRetryNotification={onRetryNotification}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar correo' }));
    await waitFor(() => {
      expect(onRetryNotification).toHaveBeenCalledWith(attention);
    });
  });

  it('ofrece las acciones permitidas para el estado y solicita el cambio', () => {
    const onChangeStatus = vi.fn();
    render(
      <AttentionCard
        attention={attention}
        now={new Date(attention.fechaIngreso).getTime()}
        onChangeStatus={onChangeStatus}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Lista para recoger' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onChangeStatus).toHaveBeenNthCalledWith(1, attention, 'LISTA_PARA_RECOGER');
    expect(onChangeStatus).toHaveBeenNthCalledWith(2, attention, 'CANCELADA');
  });

  it('solo permite entregar cuando ya está lista para recoger', () => {
    render(
      <AttentionCard
        attention={{ ...attention, estado: 'LISTA_PARA_RECOGER' }}
        now={new Date(attention.fechaIngreso).getTime()}
        onChangeStatus={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Entregar' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument();
  });

  it('alerta a los 30 minutos y ofrece WhatsApp cuando hay teléfono válido', () => {
    const now = new Date(attention.fechaIngreso).getTime() + 30 * 60_000;
    render(
      <AttentionCard
        attention={attention}
        now={now}
        whatsappPhone="3105551234"
        onChangeStatus={vi.fn()}
      />,
    );

    expect(
      screen.getByText('Atención en proceso desde hace 30 min.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Abrir WhatsApp para Ana Ruiz' }),
    ).toHaveAttribute('href', expect.stringContaining('https://wa.me/573105551234?text='));
  });

  it('no alerta antes de 30 minutos ni muestra WhatsApp si falta teléfono', () => {
    const now = new Date(attention.fechaIngreso).getTime() + 29 * 60_000;
    render(
      <AttentionCard
        attention={attention}
        now={now}
        onChangeStatus={vi.fn()}
      />,
    );

    expect(
      screen.queryByText(/Atención en proceso desde hace/),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /WhatsApp/ })).not.toBeInTheDocument();
  });

  it('despliega input inline de otro correo y reenvía al correo alterno', async () => {
    const onRetryNotification = vi.fn().mockResolvedValue(undefined);
    render(
      <AttentionCard
        attention={attention}
        now={new Date(attention.fechaIngreso).getTime()}
        onChangeStatus={vi.fn()}
        onRetryNotification={onRetryNotification}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Otro correo' }));
    const input = screen.getByLabelText('Correo alterno');
    fireEvent.change(input, { target: { value: 'alterno@ejemplo.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));

    await waitFor(() => {
      expect(onRetryNotification).toHaveBeenCalledWith(
        attention,
        'alterno@ejemplo.com',
      );
    });
  });

  it('abre el modal con la vista previa exacta del correo según el estado', () => {
    render(
      <AttentionCard
        attention={{ ...attention, estado: 'LISTA_PARA_RECOGER' }}
        now={new Date(attention.fechaIngreso).getTime()}
        onChangeStatus={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Ver correo' }));

    expect(
      screen.getByRole('dialog', { name: 'Vista previa del correo' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('PetCareFlow: Max ya esta lista para recoger'),
    ).toBeInTheDocument();
    const iframe = screen.getByTitle('Vista previa HTML del correo');
    expect(iframe).toHaveAttribute(
      'srcdoc',
      expect.stringContaining('tu mascota ya esta lista para recoger.'),
    );
  });

  it('imprime el comprobante al hacer clic en Ticket', () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});
    render(
      <AttentionCard
        attention={attention}
        now={new Date(attention.fechaIngreso).getTime()}
        onChangeStatus={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Ticket' }));

    expect(printSpy).toHaveBeenCalledTimes(1);
    printSpy.mockRestore();
  });
});
