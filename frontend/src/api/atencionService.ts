import { request } from './client';
import type {
  Atencion,
  AtencionEstadoRequest,
  AtencionRequest,
  EstadoAtencion,
} from '../types/atencion';

const BASE_PATH = '/api/v1/atenciones';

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
};
