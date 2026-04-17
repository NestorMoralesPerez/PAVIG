export interface Producto {
  idProducto?: number;    
  nombre: string;
  descripcion: string;
  precio: number;         
  stock: number;
  imagenUrl: string;      
  
  // 🚩 Para enviar al Backend (cuando creas/editas desde el formulario)
  idCategoria?: number;   

  // 🚩 Para recibir del Backend
  // Agregamos 'idCategoria?' aquí también para que TS no chille en el mapeo
  categoria?: {
    id_categoria: number; // Formato JSON / DB
    idCategoria?: number; // Formato Java (Opcional)
    nombre: string;
  };

  stripePriceId?: string; 
}