export interface Pedido {
  idPedido?: number;
  usuario: {
    id_usuario: number;
    nombre: string;
    correo: string;
  };
  ubicacion?: string;
  fecha: string; // ISO string
  estado: string;
  total: number;
  productos: {
    idProducto: number;
    nombre: string;
    precio: number;
    imagenUrl: string;
  }[];
}