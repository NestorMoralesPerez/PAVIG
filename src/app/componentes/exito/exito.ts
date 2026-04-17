import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CarritoService } from '../../servicios/carrito';
import { ProductoService } from '../../servicios/producto';
import { PedidoService } from '../../servicios/pedido';
import { UsuarioService } from '../../servicios/usuario';
import { Geolocalizacion } from '../../servicios/geolocalizacion';

@Component({
  selector: 'app-exito',
  standalone: true,
  templateUrl: './exito.html',
  styleUrls: ['./exito.css']
})
export class Exito implements OnInit {

  constructor(
    private router: Router,
    private carritoService: CarritoService,
    private productoService: ProductoService,
    private pedidoService: PedidoService,
    private usuarioService: UsuarioService,
    private geoService: Geolocalizacion
  ) {}

  ngOnInit(): void {
    const checkoutInProgress = sessionStorage.getItem('checkoutInProgress') === 'true';
    const itemsJson = sessionStorage.getItem('stripeCheckoutItems');

    if (checkoutInProgress && itemsJson) {
      const items = JSON.parse(itemsJson) as { idProducto: number; cantidad: number; }[];

      this.productoService.reducirStockCarrito(items).subscribe({
        next: () => {
          // Crear pedido después de reducir stock
          this.crearPedidoDespuesCompra(items);
          this.carritoService.vaciarCarrito();
          sessionStorage.removeItem('checkoutInProgress');
          sessionStorage.removeItem('stripeCheckoutItems');
        },
        error: (err) => {
          console.error('Error al reducir stock después del pago:', err);
          // No vaciar el carrito hasta que el stock se haya actualizado correctamente.
        }
      });
    }
  }

  private crearPedidoDespuesCompra(items: { idProducto: number; cantidad: number; }[]): void {
    const usuario = this.usuarioService.obtenerUsuarioLocal();
    if (!usuario || !usuario.id_usuario) {
      console.error('No se pudo obtener el usuario para crear el pedido');
      return;
    }

    this.obtenerUbicacionUsuario(usuario)
      .then((ubicacion) => {
        const idsProductos = items.map(item => item.idProducto);
        this.pedidoService.crearPedido(usuario.id_usuario, idsProductos, ubicacion).subscribe({
          next: (pedido) => {
            console.log('Pedido creado exitosamente:', pedido);
          },
          error: (err) => {
            console.error('Error al crear pedido:', err);
          }
        });
      })
      .catch((err) => {
        console.warn('No se obtuvo ubicación para el pedido:', err);
        const idsProductos = items.map(item => item.idProducto);
        this.pedidoService.crearPedido(usuario.id_usuario, idsProductos).subscribe({
          next: (pedido) => {
            console.log('Pedido creado exitosamente sin ubicación:', pedido);
          },
          error: (err) => {
            console.error('Error al crear pedido:', err);
          }
        });
      });
  }

  private obtenerUbicacionUsuario(usuario: any): Promise<string | undefined> {
    if (usuario?.ubicacion) {
      return Promise.resolve(typeof usuario.ubicacion === 'string'
        ? usuario.ubicacion
        : JSON.stringify(usuario.ubicacion));
    }

    if (usuario?.direccion) {
      return Promise.resolve(usuario.direccion);
    }

    return this.geoService.obtenerUbicacion().then((ubicacion) => JSON.stringify(ubicacion));
  }

  volverATienda(): void {
    this.router.navigate(['/tienda']);
  }
}