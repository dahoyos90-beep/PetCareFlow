export type TipoServicio =
  | 'BANO_Y_CORTE'
  | 'GUARDERIA_DIA'
  | 'CONSULTA_GENERAL'
  | 'DESPARASITACION';

export type EstadoAtencion =
  | 'EN_ATENCION'
  | 'LISTA_PARA_RECOGER'
  | 'ENTREGADA'
  | 'CANCELADA';

export interface Atencion {
  id: number;
  mascotaId: number;
  mascotaNombre: string;
  duenoNombre: string;
  duenoCorreo: string;
  tipoServicio: TipoServicio;
  estado: EstadoAtencion;
  notasServicio: string | null;
  notificacionEnviada: boolean;
  fechaIngreso: string;
  fechaActualizacion: string;
}

export interface AtencionRequest {
  mascotaId: number;
  tipoServicio: TipoServicio;
  notasServicio?: string;
}

export interface AtencionEstadoRequest {
  estado: EstadoAtencion;
  notasServicio?: string;
}
