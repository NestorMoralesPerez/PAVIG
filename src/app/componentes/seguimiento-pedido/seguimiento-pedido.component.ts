import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PedidoService } from '../../servicios/pedido.service';
import { UsuarioService } from '../../servicios/usuario.service';
import { Pedido } from '../../interfaces/pedido';

@Component({
  selector: 'app-seguimiento-pedido',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './seguimiento-pedido.component.html',
  styleUrls: ['./seguimiento-pedido.component.css']
})
export class SeguimientoPedidoComponent implements OnInit {

  pedidos: Pedido[] = [];

  constructor(
    @Inject(PedidoService) private pedidoService: PedidoService,
    @Inject(UsuarioService) private usuarioService: UsuarioService
  ) {}

  ngOnInit(): void {
    const usuario = this.usuarioService.obtenerUsuarioLocal();
    if (usuario && usuario.id_usuario) {
      this.pedidoService.getPorUsuario(usuario.id_usuario).subscribe({
        next: (pedidos: Pedido[]) => {
          this.pedidos = pedidos;
        },
        error: (err: any) => {
          console.error('Error al obtener pedidos:', err);
        }
      });
    }
  }

  getEstadoClass(estado: string): string {
    switch (estado.toLowerCase()) {
      case 'pendiente':
        return 'estado-pendiente';
      case 'enviado':
        return 'estado-enviado';
      case 'entregado':
        return 'estado-entregado';
      case 'cancelado':
        return 'estado-cancelado';
      default:
        return '';
    }
  }
}