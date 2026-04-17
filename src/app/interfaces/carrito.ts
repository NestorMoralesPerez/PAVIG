export interface ItemCarrito {
  idProducto: number;
  nombre: string;
  precio: number;
  cantidad: number;
  imagenUrl: string;
  descripcion: string;
  stripePriceId?: string;
}

export interface Carrito {
  items: ItemCarrito[];
  total: number;
}
