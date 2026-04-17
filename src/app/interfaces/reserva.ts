export interface Reserva {
  id?: number;
  nombre: string;
  telefono: string;
  email?: string;
  fecha: string;
  hora: string;
  servicio: string;
  comentarios?: string;
  creadoEn?: string;
}
