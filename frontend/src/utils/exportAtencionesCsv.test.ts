import { describe, expect, it } from 'vitest';
import { createAtencionesCsv } from './exportAtencionesCsv';
import type { Atencion } from '../types/atencion';

const today = new Date(2026, 11, 5, 12);
const attention: Atencion = {
  id: 1,
  mascotaId: 5,
  mascotaNombre: 'Max, "El Grande"',
  duenoNombre: 'Ana Ruiz',
  duenoCorreo: 'ana@example.com',
  tipoServicio: 'BANO_Y_CORTE',
  estado: 'EN_ATENCION',
  notasServicio: 'Revisar, "alergia"\nantes del baño',
  notificacionEnviada: false,
  fechaIngreso: new Date(2026, 11, 5, 9).toISOString(),
  fechaActualizacion: new Date(2026, 11, 5, 9).toISOString(),
};

describe('createAtencionesCsv', () => {
  it('exporta solo el día local, con BOM, títulos y celdas escapadas', () => {
    const previousDay = {
      ...attention,
      id: 2,
      fechaIngreso: new Date(2026, 11, 4, 23, 50).toISOString(),
    };

    const csv = createAtencionesCsv([attention, previousDay], today);

    expect(csv.startsWith('\uFEFF"Fecha de ingreso"')).toBe(true);
    expect(csv).toContain('"Max, ""El Grande"""');
    expect(csv).toContain('"Revisar, ""alergia""\nantes del baño"');
    expect(csv).toContain('"No"');
    expect(csv.split('\r\n')).toHaveLength(2);
  });

  it('genera encabezados válidos cuando el día no tiene atenciones', () => {
    const csv = createAtencionesCsv([], today);

    expect(csv).toContain('"Correo enviado"');
    expect(csv.split('\r\n')).toHaveLength(1);
  });
});
