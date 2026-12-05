import type { TipoServicio } from './atencion';

export type NotifyEstado =
  | 'EN_ATENCION'
  | 'LISTA_PARA_RECOGER'
  | 'CANCELADA';

export type NotifyEvent =
  | 'INGRESO_SERVICIO'
  | 'MASCOTA_LISTA'
  | 'ATENCION_CANCELADA';

export interface NotifyPayload {
  evento: NotifyEvent;
  to: string;
  duenoNombre: string;
  mascotaNombre: string;
  tipoServicio: TipoServicio;
  estado: NotifyEstado;
  notas?: string;
}

export interface NotifyResponse {
  ok: boolean;
  providerId?: string;
  error?: string;
}
