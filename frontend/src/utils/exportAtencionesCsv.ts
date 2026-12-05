import type { Atencion } from '../types/atencion';
import { SERVICE_LABELS, STATE_LABELS } from './attentionLabels';

function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

export function createAtencionesCsv(
  atenciones: Atencion[],
  now: Date = new Date(),
): string {
  const today = localDateKey(now);
  const rows = [
    [
      'Fecha de ingreso',
      'Mascota',
      'Dueño',
      'Correo del dueño',
      'Servicio',
      'Estado',
      'Notas',
      'Correo enviado',
    ],
    ...atenciones
      .filter((attention) => {
        const enteredAt = new Date(attention.fechaIngreso);
        return (
          !Number.isNaN(enteredAt.getTime()) &&
          localDateKey(enteredAt) === today
        );
      })
      .map((attention) => [
        attention.fechaIngreso,
        attention.mascotaNombre,
        attention.duenoNombre,
        attention.duenoCorreo,
        SERVICE_LABELS[attention.tipoServicio],
        STATE_LABELS[attention.estado],
        attention.notasServicio ?? '',
        attention.notificacionEnviada ? 'Sí' : 'No',
      ]),
  ];

  return `\uFEFF${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}`;
}

export function downloadAtencionesCsv(
  atenciones: Atencion[],
  now: Date = new Date(),
): void {
  const date = localDateKey(now);
  const blob = new Blob([createAtencionesCsv(atenciones, now)], {
    type: 'text/csv;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `atenciones-${date}.csv`;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
