import type { Atencion, TipoServicio } from '../types/atencion';
import type { Dueno } from '../types/dueno';
import type { Especie, Mascota } from '../types/mascota';
import { SERVICE_LABELS, SPECIES_LABELS } from './attentionLabels';

const SERVICE_TYPES: TipoServicio[] = [
  'BANO_Y_CORTE',
  'GUARDERIA_DIA',
  'CONSULTA_GENERAL',
  'DESPARASITACION',
];
const SPECIES: Especie[] = ['PERRO', 'GATO', 'OTRO'];

export interface DailyAttentionCount {
  date: Date;
  label: string;
  count: number;
}

export interface ServiceDemand {
  tipoServicio: TipoServicio;
  label: string;
  count: number;
}

export interface SpeciesDistribution {
  especie: Especie;
  label: string;
  count: number;
  percentage: number;
}

export interface AnalyticsData {
  totalDuenos: number;
  totalMascotas: number;
  enAtencion: number;
  listasParaRecoger: number;
  tasaCorreosEnviados: number;
  ingresosPorDia: DailyAttentionCount[];
  serviciosMasSolicitados: ServiceDemand[];
  mascotasPorEspecie: SpeciesDistribution[];
}

function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function dateLabel(date: Date): string {
  const weekday = new Intl.DateTimeFormat('es-CO', {
    weekday: 'short',
  }).format(date);
  return `${weekday.replace('.', '')} ${date.getDate()}`;
}

export function getAnalyticsData(
  duenos: Dueno[],
  mascotas: Mascota[],
  atenciones: Atencion[],
  now: Date = new Date(),
): AnalyticsData {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const ingresosPorDia: DailyAttentionCount[] = Array.from(
    { length: 7 },
    (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      const dateKey = localDateKey(date);
      return {
        date,
        label: dateLabel(date),
        count: atenciones.filter((attention) => {
          const enteredAt = new Date(attention.fechaIngreso);
          return (
            !Number.isNaN(enteredAt.getTime()) &&
            localDateKey(enteredAt) === dateKey
          );
        }).length,
      };
    },
  );

  const servicesMasSolicitados = SERVICE_TYPES.map((tipoServicio) => ({
    tipoServicio,
    label: SERVICE_LABELS[tipoServicio],
    count: atenciones.filter(
      (attention) => attention.tipoServicio === tipoServicio,
    ).length,
  })).sort((left, right) => right.count - left.count);

  const mascotasPorEspecie = SPECIES.map((especie) => {
    const count = mascotas.filter((pet) => pet.especie === especie).length;
    return { especie, label: SPECIES_LABELS[especie], count, percentage: 0 };
  });
  const totalMascotas = mascotas.length;

  return {
    totalDuenos: duenos.length,
    totalMascotas,
    enAtencion: atenciones.filter(
      (attention) => attention.estado === 'EN_ATENCION',
    ).length,
    listasParaRecoger: atenciones.filter(
      (attention) => attention.estado === 'LISTA_PARA_RECOGER',
    ).length,
    tasaCorreosEnviados:
      atenciones.length === 0
        ? 0
        : Math.round(
            (atenciones.filter((attention) => attention.notificacionEnviada)
              .length /
              atenciones.length) *
              100,
          ),
    ingresosPorDia,
    serviciosMasSolicitados: servicesMasSolicitados,
    mascotasPorEspecie: mascotasPorEspecie.map((species) => ({
      ...species,
      percentage:
        totalMascotas === 0
          ? 0
          : Math.round((species.count / totalMascotas) * 100),
    })),
  };
}

export function normalizeSearchValue(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es-CO')
    .trim();
}
