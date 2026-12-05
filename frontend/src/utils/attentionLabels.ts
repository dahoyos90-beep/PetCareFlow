import type {
  EstadoAtencion,
  TipoServicio,
} from '../types/atencion';
import type { Especie } from '../types/mascota';

export const SERVICE_LABELS: Record<TipoServicio, string> = {
  BANO_Y_CORTE: 'Baño y corte',
  GUARDERIA_DIA: 'Guardería por día',
  CONSULTA_GENERAL: 'Consulta general',
  DESPARASITACION: 'Desparasitación',
};

export const STATE_LABELS: Record<EstadoAtencion, string> = {
  EN_ATENCION: 'En atención',
  LISTA_PARA_RECOGER: 'Lista para recoger',
  ENTREGADA: 'Entregada',
  CANCELADA: 'Cancelada',
};

export const SPECIES_LABELS: Record<Especie, string> = {
  PERRO: 'Perro',
  GATO: 'Gato',
  OTRO: 'Otro',
};
