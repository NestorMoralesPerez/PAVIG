import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CategoriaService {

  // Asegúrate de que esta URL coincida con tu @RequestMapping en Spring Boot
  private apiUrl = 'http://localhost:8080/api/categorias';

  constructor(private http: HttpClient) { }

  // Obtener todas las categorías para el select del formulario
  getLista(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  // Guardar una nueva categoría (cuando el usuario elige "+ CREAR NUEVA")
  guardar(categoria: { nombre: string }): Observable<any> {
    return this.http.post<any>(this.apiUrl, categoria);
  }

  // Opcional: Eliminar o editar categorías en el futuro
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}