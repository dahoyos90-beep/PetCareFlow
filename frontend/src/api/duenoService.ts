import { request } from './client';
import type { Dueno, DuenoRequest } from '../types/dueno';

const BASE_PATH = '/api/v1/duenos';

export const duenoService = {
  crear(body: DuenoRequest): Promise<Dueno> {
    return request<Dueno>(BASE_PATH, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  listar(): Promise<Dueno[]> {
    return request<Dueno[]>(BASE_PATH);
  },
};
