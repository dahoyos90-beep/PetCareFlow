import { describe, expect, it } from 'vitest';
import { getWhatsappPhoneForAttention, normalizeWhatsappPhone, createWhatsappUrl } from './whatsapp';
import type { Atencion } from '../types/atencion';
import type { Dueno } from '../types/dueno';
import type { Mascota } from '../types/mascota';

const attention: Atencion = {
  id: 20,
  mascotaId: 5,
  mascotaNombre: 'Max',
  duenoNombre: 'Ana Ruiz',
  duenoCorreo: 'ana@example.com',
  tipoServicio: 'BANO_Y_CORTE',
  estado: 'LISTA_PARA_RECOGER',
  notasServicio: null,
  notificacionEnviada: true,
  fechaIngreso: '2026-12-05T09:00:00Z',
  fechaActualizacion: '2026-12-05T10:00:00Z',
};

const pets: Mascota[] = [
  {
    id: 5,
    nombre: 'Max',
    especie: 'PERRO',
    raza: null,
    pesoKg: null,
    notasCuidado: null,
    duenoId: 3,
    duenoNombre: 'Ana Ruiz',
    duenoCorreo: 'ana@example.com',
  },
];

const owners: Dueno[] = [
  {
    id: 3,
    nombre: 'Ana Ruiz',
    correo: 'ana@example.com',
    telefono: '(310) 555-1234',
    creadoEn: '2026-12-01T10:00:00Z',
  },
];

describe('WhatsApp contact links', () => {
  it('resuelve al dueño por la mascota y normaliza un celular colombiano', () => {
    const phone = getWhatsappPhoneForAttention(attention, pets, owners);
    expect(phone).toBe('(310) 555-1234');
    expect(normalizeWhatsappPhone(phone ?? '')).toBe('573105551234');
  });

  it('codifica un mensaje con servicio y estado y rechaza teléfonos inválidos', () => {
    const url = createWhatsappUrl('3105551234', attention);
    expect(url).toContain('https://wa.me/573105551234?text=');
    expect(decodeURIComponent(url ?? '')).toContain(
      'Hola Ana Ruiz, te escribimos de PetCareFlow: la atención de Max',
    );
    expect(decodeURIComponent(url ?? '')).toContain(
      'Baño y corte) se encuentra en estado «Lista para recoger».',
    );
    expect(normalizeWhatsappPhone('123')).toBeNull();
    expect(createWhatsappUrl('123', attention)).toBeNull();
  });
});
