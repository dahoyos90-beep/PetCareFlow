import type { Atencion } from '../types/atencion';
import type { Dueno } from '../types/dueno';
import type { Mascota } from '../types/mascota';
import { SERVICE_LABELS, STATE_LABELS } from './attentionLabels';

export function getWhatsappPhoneForAttention(
  attention: Atencion,
  mascotas: Mascota[],
  duenos: Dueno[],
): string | null {
  const mascota = mascotas.find((pet) => pet.id === attention.mascotaId);
  const dueno = mascota
    ? duenos.find((owner) => owner.id === mascota.duenoId)
    : undefined;
  return dueno && normalizeWhatsappPhone(dueno.telefono)
    ? dueno.telefono
    : null;
}

export function normalizeWhatsappPhone(phone: string): string | null {
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 10) digits = `57${digits}`;
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

export function createWhatsappUrl(
  phone: string,
  attention: Atencion,
): string | null {
  const normalizedPhone = normalizeWhatsappPhone(phone);
  if (!normalizedPhone) return null;

  const message =
    `Hola ${attention.duenoNombre}, te escribimos de PetCareFlow: la atención ` +
    `de ${attention.mascotaNombre} (${SERVICE_LABELS[attention.tipoServicio]}) ` +
    `se encuentra en estado «${STATE_LABELS[attention.estado]}».`;
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}
