import { describe, expect, it } from 'vitest';
import { getAnalyticsData, normalizeSearchValue } from './analytics';
import type { Atencion } from '../types/atencion';
import type { Dueno } from '../types/dueno';
import type { Mascota } from '../types/mascota';

const duenos: Dueno[] = [
  {
    id: 1,
    nombre: 'Ana Ruiz',
    correo: 'ana@example.com',
    telefono: '3105551234',
    creadoEn: '2026-12-01T10:00:00Z',
  },
];

const mascotas: Mascota[] = [
  {
    id: 1,
    nombre: 'Max',
    especie: 'PERRO',
    raza: null,
    pesoKg: null,
    notasCuidado: null,
    duenoId: 1,
    duenoNombre: 'Ana Ruiz',
    duenoCorreo: 'ana@example.com',
  },
  {
    id: 2,
    nombre: 'Mila',
    especie: 'GATO',
    raza: null,
    pesoKg: null,
    notasCuidado: null,
    duenoId: 1,
    duenoNombre: 'Ana Ruiz',
    duenoCorreo: 'ana@example.com',
  },
];

function attention(
  id: number,
  fechaIngreso: string,
  estado: Atencion['estado'],
  tipoServicio: Atencion['tipoServicio'],
  notificacionEnviada: boolean,
  mascotaId = 1,
): Atencion {
  return {
    id,
    mascotaId,
    mascotaNombre: 'Max',
    duenoNombre: 'Ana Ruiz',
    duenoCorreo: 'ana@example.com',
    tipoServicio,
    estado,
    notasServicio: null,
    notificacionEnviada,
    fechaIngreso,
    fechaActualizacion: fechaIngreso,
  };
}

describe('getAnalyticsData', () => {
  it('calcula KPI, los siete días locales, demanda y especies', () => {
    const now = new Date(2026, 11, 5, 12);
    const today = new Date(2026, 11, 5, 9).toISOString();
    const yesterday = new Date(2026, 11, 4, 9).toISOString();
    const records = [
      attention(1, today, 'EN_ATENCION', 'BANO_Y_CORTE', true),
      attention(2, yesterday, 'LISTA_PARA_RECOGER', 'GUARDERIA_DIA', false),
      attention(3, '2026-11-20T09:00:00Z', 'ENTREGADA', 'BANO_Y_CORTE', true),
    ];

    const result = getAnalyticsData(duenos, mascotas, records, now);

    expect(result).toMatchObject({
      totalDuenos: 1,
      totalMascotas: 2,
      enAtencion: 1,
      listasParaRecoger: 1,
      tasaCorreosEnviados: 50,
    });
    expect(result.ingresosPorDia).toHaveLength(7);
    expect(result.ingresosPorDia.at(-1)?.count).toBe(1);
    expect(result.ingresosPorDia.at(-2)?.count).toBe(1);
    expect(result.ingresosPorDia.slice(0, 5).every((day) => day.count === 0)).toBe(
      true,
    );
    expect(result.serviciosMasSolicitados[0]).toMatchObject({
      tipoServicio: 'BANO_Y_CORTE',
      count: 1,
    });
    expect(result.mascotasPorEspecie).toMatchObject([
      { especie: 'PERRO', count: 1, percentage: 100 },
      { especie: 'GATO', count: 0, percentage: 0 },
      { especie: 'OTRO', count: 0, percentage: 0 },
    ]);
  });

  it('filters metrics by local date range and buckets long histories by month', () => {
    const now = new Date(2026, 11, 5, 12);
    const records = [
      attention(1, new Date(2026, 11, 5, 9).toISOString(), 'EN_ATENCION', 'BANO_Y_CORTE', true),
      attention(2, new Date(2026, 11, 1, 9).toISOString(), 'ENTREGADA', 'GUARDERIA_DIA', true, 2),
      attention(3, new Date(2026, 10, 2, 9).toISOString(), 'CANCELADA', 'CONSULTA_GENERAL', false, 2),
    ];

    const today = getAnalyticsData(duenos, mascotas, records, now, 'today');
    expect(today.ingresosPorDia).toHaveLength(1);
    expect(today.ingresosPorDia[0].count).toBe(1);
    expect(today.enAtencion).toBe(1);
    expect(today.mascotasPorEspecie).toMatchObject([
      { especie: 'PERRO', count: 1, percentage: 100 },
      { especie: 'GATO', count: 0, percentage: 0 },
      { especie: 'OTRO', count: 0, percentage: 0 },
    ]);

    const all = getAnalyticsData(duenos, mascotas, records, now, 'all');
    expect(all.ingresosPorDia.map((bucket) => bucket.label)).toEqual([
      'nov de 26',
      'dic de 26',
    ]);
    expect(all.ingresosPorDia.map((bucket) => bucket.count)).toEqual([1, 2]);
    expect(all.mascotasPorEspecie).toMatchObject([
      { especie: 'PERRO', count: 1, percentage: 50 },
      { especie: 'GATO', count: 1, percentage: 50 },
      { especie: 'OTRO', count: 0, percentage: 0 },
    ]);
  });

  it('muestra tasa cero cuando no hay atenciones y normaliza tildes al buscar', () => {
    const result = getAnalyticsData(duenos, [], [], new Date(2026, 11, 5));

    expect(result.tasaCorreosEnviados).toBe(0);
    expect(result.mascotasPorEspecie.every((species) => species.count === 0)).toBe(
      true,
    );
    expect(normalizeSearchValue('  Guardería DÍA  ')).toBe('guarderia dia');
  });
});
