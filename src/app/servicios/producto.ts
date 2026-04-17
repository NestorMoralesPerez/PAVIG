import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Producto } from '../interfaces/producto';

@Injectable({
  providedIn: 'root'
})
export class ProductoService {
  private apiUrl = 'http://localhost:8080/api/productos';

  constructor(private http: HttpClient) { }

  //  Obtener todos los productos
  getLista(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.apiUrl}/lista`);
  }

  //Guardar o Actualizar producto con imagen opcional
  // Cambiamos 'imagen: File' por 'imagen?: File | null' para evitar el error en el .ts
  guardar(producto: Producto, imagen?: File | null): Observable<Producto> {
    const formData = new FormData();
    
    // Agregamos el JSON del producto
    formData.append('producto', new Blob([JSON.stringify(producto)], {
      type: 'application/json'
    }));
    
    // Solo agregamos la imagen al FormData si realmente el usuario seleccionó una
    if (imagen) {
      formData.append('imagen', imagen);
    }

    // Lógica inteligente: Si tiene ID, es una edición (PUT), si no, es creación (POST)
    if (producto.idProducto) {
      return this.http.put<Producto>(`${this.apiUrl}/editar/${producto.idProducto}`, formData);
    } else {
      return this.http.post<Producto>(`${this.apiUrl}/guardar`, formData);
    }
  }

  //  Eliminar producto
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/eliminar/${id}`);
  }

  // Actualizar solo el stock en MySQL
  actualizarStock(id: number, nuevoStock: number): Observable<Producto> {
    // Es mejor pasar el stock como un parámetro de ruta o un objeto para evitar problemas de parsing en Spring
    return this.http.put<Producto>(`${this.apiUrl}/actualizar-stock/${id}?stock=${nuevoStock}`, {});
  }

  reducirStockCarrito(items: { idProducto: number; cantidad: number; }[]): Observable<Producto[]> {
    return this.http.put<Producto[]>(`${this.apiUrl}/reducir-stock`, items);
  }
}