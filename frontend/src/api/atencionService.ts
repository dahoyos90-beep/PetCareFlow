import { request } from './client';
import type {
  Atencion,
  AtencionEstadoRequest,
  AtencionRequest,
  EstadoAtencion,
} from '../types/atencion';

const BASE_PATH = '/atenciones';

export const atencionService = {
  crear(body: AtencionRequest): Promise<Atencion> {
    return request<Atencion>(BASE_PATH, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  listar(estado?: EstadoAtencion): Promise<Atencion[]> {
    const query = estado ? `?estado=${encodeURIComponent(estado)}` : '';
    return request<Atencion[]>(`${BASE_PATH}${query}`);
  },

  cambiarEstado(
    id: number,
    body: AtencionEstadoRequest,
  ): Promise<Atencion> {
    return request<Atencion>(`${BASE_PATH}/${id}/estado`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },

  reintentarNotificacion(id: number, email?: string): Promise<Atencion> {
    const trimmedEmail = email?.trim();
    return request<Atencion>(`${BASE_PATH}/${id}/reintentar-notificacion`, {
      method: 'POST',
      ...(trimmedEmail ? { body: JSON.stringify({ email: trimmedEmail }) } : {}),
    });
  },
};
