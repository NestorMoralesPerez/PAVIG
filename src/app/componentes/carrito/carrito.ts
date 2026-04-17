import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CarritoService } from '../../servicios/carrito';
import { Pago } from '../../servicios/pago';
import { Carrito, ItemCarrito } from '../../interfaces/carrito';

@Component({
  selector: 'app-carrito',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './carrito.html',
  styleUrls: ['./carrito.css']
})
export class CarritoComponent implements OnInit {
  carrito: Carrito = { items: [], total: 0 };
  procesandoPago: boolean = false;
  usuarioLogueado: any = null;

  constructor(
    private carritoService: CarritoService,
    private pagoService: Pago,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.obtenerSesion();
    this.carritoService.getCarrito().subscribe(carrito => {
      this.carrito = carrito;
      this.cdr.detectChanges();
    });
  }

  obtenerSesion(): void {
    const datos = localStorage.getItem('usuarioLogueado');
    if (datos) {
      try {
        this.usuarioLogueado = JSON.parse(datos);
      } catch (e) {
        console.error('Error leyendo sesión:', e);
        this.router.navigate(['/login']);
      }
    } else {
      this.router.navigate(['/login']);
    }
  }

  incrementarCantidad(item: ItemCarrito): void {
    this.carritoService.actualizarCantidad(item.idProducto, item.cantidad + 1);
  }

  decrementarCantidad(item: ItemCarrito): void {
    if (item.cantidad > 1) {
      this.carritoService.actualizarCantidad(item.idProducto, item.cantidad - 1);
    }
  }

  removerProducto(idProducto: number): void {
    this.carritoService.removerDelCarrito(idProducto);
  }

  vaciarCarrito(): void {
    if (confirm('¿Está seguro de que desea vaciar el carrito?')) {
      this.carritoService.vaciarCarrito();
    }
  }

  procederAlPago(): void {
    if (this.carrito.items.length === 0) {
      alert('El carrito está vacío');
      return;
    }

    if (!this.usuarioLogueado) {
      this.router.navigate(['/login']);
      return;
    }

    this.procesandoPago = true;

    // Obtener los items para enviar al backend
    const items = this.carritoService.getItemsParaPagar();

    // Llamar al servicio de pago con los items del carrito
    this.pagoService.crearSesionPagoCarrito(items).subscribe({
      next: (res) => {
        if (res?.url) {
          // Marcar que iniciamos un checkout; sólo vaciaremos después de pago exitoso
          sessionStorage.setItem('checkoutInProgress', 'true');
          sessionStorage.setItem('stripeCheckoutItems', JSON.stringify(items));
          window.location.href = res.url;
        } else {
          alert('Error: No se recibió la URL de Stripe');
          this.procesandoPago = false;
        }
      },
      error: (err) => {
        console.error('Error al procesar pago:', err);
        alert('Error al procesar el pago. Intente de nuevo.');
        this.procesandoPago = false;
      }
    });
  }

  continuarComprando(): void {
    this.router.navigate(['/tienda']);
  }

  formatoMoneda(valor: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(valor);
  }
}
