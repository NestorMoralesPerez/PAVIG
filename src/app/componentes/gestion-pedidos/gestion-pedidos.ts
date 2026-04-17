import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Pedido } from '../../interfaces/pedido';
import { PedidoService } from '../../servicios/pedido';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-gestion-pedidos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gestion-pedidos.html',
  styleUrls: ['./gestion-pedidos.css'],
})
export class GestionPedidos implements OnInit {

  listaPedidos: Pedido[] = [];
  historialVentas: Pedido[] = [];
  vistaActual: 'pedidos' | 'ventas' = 'pedidos';

  constructor(
    private pedidoService: PedidoService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarPedidos();
    this.cargarHistorialVentas();
  }

  cargarPedidos(): void {
    this.pedidoService.getLista().subscribe({
      next: (data) => {
        this.listaPedidos = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar pedidos:', err)
    });
  }

  cargarHistorialVentas(): void {
    this.pedidoService.getHistorialVentas().subscribe({
      next: (data) => {
        this.historialVentas = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar historial de ventas:', err)
    });
  }

  cambiarEstado(pedido: Pedido, nuevoEstado: string): void {
    if (pedido.idPedido) {
      this.pedidoService.cambiarEstado(pedido.idPedido, nuevoEstado).subscribe({
        next: (res) => {
          pedido.estado = res.estado;
          this.cdr.detectChanges();
          if (nuevoEstado === 'entregado') {
            this.cargarHistorialVentas();
          }
        },
        error: (err) => {
          console.error('Error al cambiar estado:', err);
          alert('No se pudo cambiar el estado del pedido.');
        }
      });
    }
  }

  cambiarVista(vista: 'pedidos' | 'ventas'): void {
    this.vistaActual = vista;
  }

}
