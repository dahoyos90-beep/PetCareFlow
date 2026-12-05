export interface Dueno {
  id: number;
  nombre: string;
  correo: string;
  telefono: string;
  creadoEn: string;
}

export type DuenoRequest = Pick<Dueno, 'nombre' | 'correo' | 'telefono'>;
