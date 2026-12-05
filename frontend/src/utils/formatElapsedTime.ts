export const ATTENTION_WARNING_AFTER_MS = 30 * 60 * 1000;

export function getElapsedMinutes(
  fechaIngreso: string,
  now: number = Date.now(),
): number | null {
  const enteredAt = new Date(fechaIngreso).getTime();
  if (Number.isNaN(enteredAt)) return null;
  return Math.max(0, Math.floor((now - enteredAt) / 60_000));
}

export function formatElapsedTime(minutes: number | null): string {
  if (minutes === null) return 'Tiempo no disponible';
  if (minutes < 1) return 'Menos de 1 min';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (hours < 24) {
    return remainingMinutes === 0
      ? `${hours} h`
      : `${hours} h ${String(remainingMinutes).padStart(2, '0')} min`;
  }
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  return remainingHours === 0
    ? `${days} d`
    : `${days} d ${remainingHours} h`;
}
