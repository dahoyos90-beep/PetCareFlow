import { request } from './client';
import type { Mascota, MascotaRequest } from '../types/mascota';

const BASE_PATH = '/api/v1/mascotas';

export const mascotaService = {
  crear(body: MascotaRequest): Promise<Mascota> {
    return request<Mascota>(BASE_PATH, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  listar(): Promise<Mascota[]> {
    return request<Mascota[]>(BASE_PATH);
  },
};
