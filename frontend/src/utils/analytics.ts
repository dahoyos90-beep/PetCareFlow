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

export type AnalyticsRange = 'today' | 'last7days' | 'all';

function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function dateLabel(date: Date, monthly = false): string {
  if (monthly) {
    return new Intl.DateTimeFormat('es-CO', {
      month: 'short',
      year: '2-digit',
    }).format(date);
  }
  const weekday = new Intl.DateTimeFormat('es-CO', {
    weekday: 'short',
  }).format(date);
  return `${weekday.replace('.', '')} ${date.getDate()}`;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function calendarDayNumber(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}

function getDailyCounts(
  attentions: Atencion[],
  start: Date,
  today: Date,
  monthly: boolean,
): DailyAttentionCount[] {
  const buckets: DailyAttentionCount[] = [];
  const counts = new Map<string, number>();
  for (const attention of attentions) {
    const enteredAt = new Date(attention.fechaIngreso);
    if (Number.isNaN(enteredAt.getTime())) continue;
    const key = monthly
      ? `${enteredAt.getFullYear()}-${String(enteredAt.getMonth() + 1).padStart(2, '0')}`
      : localDateKey(enteredAt);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const cursor = monthly
    ? new Date(start.getFullYear(), start.getMonth(), 1)
    : new Date(start);
  const end = monthly
    ? new Date(today.getFullYear(), today.getMonth(), 1)
    : new Date(today);

  while (cursor <= end) {
    const bucketDate = new Date(cursor);
    const bucketKey = monthly
      ? `${bucketDate.getFullYear()}-${String(bucketDate.getMonth() + 1).padStart(2, '0')}`
      : localDateKey(bucketDate);
    const count = counts.get(bucketKey) ?? 0;
    buckets.push({
      date: bucketDate,
      label: dateLabel(bucketDate, monthly),
      count,
    });
    if (monthly) cursor.setMonth(cursor.getMonth() + 1);
    else cursor.setDate(cursor.getDate() + 1);
  }
  return buckets;
}

export function getAnalyticsData(
  duenos: Dueno[],
  mascotas: Mascota[],
  atenciones: Atencion[],
  now: Date = new Date(),
  range: AnalyticsRange = 'last7days',
): AnalyticsData {
  const today = startOfDay(now);
  const validAttentions = atenciones.filter(
    (attention) => !Number.isNaN(new Date(attention.fechaIngreso).getTime()),
  );
  const earliestAttention = validAttentions.reduce<Date | null>((earliest, attention) => {
    const date = startOfDay(new Date(attention.fechaIngreso));
    return earliest === null || date < earliest ? date : earliest;
  }, null);
  const rangeStart = new Date(today);
  if (range === 'last7days') rangeStart.setDate(rangeStart.getDate() - 6);
  if (range === 'all' && earliestAttention) rangeStart.setTime(earliestAttention.getTime());

  const filteredAttentions = validAttentions.filter((attention) => {
    const enteredAt = new Date(attention.fechaIngreso);
    const enteredDay = startOfDay(enteredAt);
    return enteredDay >= rangeStart && enteredDay <= today;
  });
  const monthly =
    range === 'all' &&
    calendarDayNumber(today) - calendarDayNumber(rangeStart) > 30;
  const ingresosPorDia = getDailyCounts(
    filteredAttentions,
    rangeStart,
    today,
    monthly,
  );

  const servicesMasSolicitados = SERVICE_TYPES.map((tipoServicio) => ({
    tipoServicio,
    label: SERVICE_LABELS[tipoServicio],
    count: filteredAttentions.filter(
      (attention) => attention.tipoServicio === tipoServicio,
    ).length,
  })).sort((left, right) => right.count - left.count);

  const petsWithAttention = new Set(
    filteredAttentions.map((attention) => attention.mascotaId),
  );
  const rangedPets = mascotas.filter((pet) => petsWithAttention.has(pet.id));
  const mascotasPorEspecie = SPECIES.map((especie) => {
    const count = rangedPets.filter((pet) => pet.especie === especie).length;
    return { especie, label: SPECIES_LABELS[especie], count, percentage: 0 };
  });
  const totalRangedPets = rangedPets.length;

  return {
    totalDuenos: duenos.length,
    totalMascotas: mascotas.length,
    enAtencion: filteredAttentions.filter(
      (attention) => attention.estado === 'EN_ATENCION',
    ).length,
    listasParaRecoger: filteredAttentions.filter(
      (attention) => attention.estado === 'LISTA_PARA_RECOGER',
    ).length,
    tasaCorreosEnviados:
      filteredAttentions.length === 0
        ? 0
        : Math.round(
            (filteredAttentions.filter((attention) => attention.notificacionEnviada)
              .length /
              filteredAttentions.length) *
              100,
          ),
    ingresosPorDia,
    serviciosMasSolicitados: servicesMasSolicitados,
    mascotasPorEspecie: mascotasPorEspecie.map((species) => ({
      ...species,
      percentage:
        totalRangedPets === 0
          ? 0
          : Math.round((species.count / totalRangedPets) * 100),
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
