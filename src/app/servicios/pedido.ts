import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Pedido } from '../interfaces/pedido';

@Injectable({
  providedIn: 'root'
})
export class PedidoService {

  private apiUrl = 'http://localhost:8080/api/pedidos';

  constructor(private http: HttpClient) { }

  getLista(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${this.apiUrl}/lista`);
  }

  getPorUsuario(idUsuario: number): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${this.apiUrl}/usuario/${idUsuario}`);
  }

  crearPedido(idUsuario: number, idsProductos: number[], ubicacion?: string): Observable<Pedido> {
    let params = new HttpParams()
      .set('idUsuario', idUsuario.toString())
      .set('idsProductos', idsProductos.join(','));

    if (ubicacion) {
      params = params.set('ubicacion', ubicacion);
    }

    return this.http.post<Pedido>(`${this.apiUrl}/crear`, null, { params });
  }

  cambiarEstado(id: number, estado: string): Observable<Pedido> {
    const params = new HttpParams().set('estado', estado);
    return this.http.put<Pedido>(`${this.apiUrl}/cambiar-estado/${id}`, null, { params });
  }

  getHistorialVentas(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${this.apiUrl}/historial-ventas`);
  }

}