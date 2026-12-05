export type Especie = 'PERRO' | 'GATO' | 'OTRO';

export interface Mascota {
  id: number;
  nombre: string;
  especie: Especie;
  raza: string | null;
  pesoKg: number | null;
  notasCuidado: string | null;
  duenoId: number;
  duenoNombre: string;
  duenoCorreo: string;
}

export interface MascotaRequest {
  nombre: string;
  especie: Especie;
  raza?: string;
  pesoKg?: number;
  notasCuidado?: string;
  duenoId: number;
}
