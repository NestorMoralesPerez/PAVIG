import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Pago {

  // La URL de tu PagoController en Spring Boot
  private apiUrl = 'http://localhost:8080/api/pagos';

  constructor(private http: HttpClient) { }

  // Método para pedir la sesión de Stripe (producto único)
  crearSesionPago(idProducto: number): Observable<any> {
    // Enviamos el ID en el formato que espera el @RequestBody Map<String, Long>
    return this.http.post(`${this.apiUrl}/crear-sesion`, { idProducto });
  }

  // Método para pedir la sesión de Stripe (carrito completo)
  crearSesionPagoCarrito(items: { idProducto: number; cantidad: number }[]): Observable<any> {
    // Enviamos los items del carrito al backend
    return this.http.post(`${this.apiUrl}/crear-sesion-carrito`, { items });
  }

  // Método para procesar webhook (simulado para desarrollo)
  procesarWebhook(payload: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/webhook`, payload, {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Método para registrar pedido (temporal para desarrollo)
  registrarPedido(total: number = 250.00): Observable<any> {
    return this.http.post(`http://localhost:8080/dashboard/registrar-pedido-prueba`, { total }, {
      headers: { 'Content-Type': 'application/json' }
    });
  }
}