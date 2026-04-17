import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router'; 
import { AuthGoogle } from '../../servicios/auth-google'; 
import { ProductoService } from '../../servicios/producto';
import { UsuarioService } from '../../servicios/usuario';
import { PedidoService } from '../../servicios/pedido';

@Component({
  selector: 'app-principal-admin',
  standalone: true,
  imports: [CommonModule, RouterModule], 
  templateUrl: './principal-admin.html',
  styleUrl: './principal-admin.css'
})
export class PrincipalAdmin implements OnInit {
  public ruta = inject(Router);
  private authGoogle = inject(AuthGoogle);
  private productoService = inject(ProductoService);
  private usuarioService = inject(UsuarioService);
  private pedidoService = inject(PedidoService);
  private cdr = inject(ChangeDetectorRef);
  
  perfil: any = null;
  totalInventario: number = 0;
  cargandoInventario: boolean = true;
  totalUsuarios: number = 0;
  cargandoUsuarios: boolean = true;
  totalPedidosPendientes: number = 0;
  cargandoPedidosPendientes: boolean = true;
  crecimientoSemanal: number | null = null;
  cargandoCrecimiento: boolean = true;

  ngOnInit(): void {
    this.verificarSesionAdmin();
    this.cargarTotalInventario();
    this.cargarTotalUsuarios();
    this.cargarTotalPedidosPendientes();
    this.cargarCrecimientoSemanal();
  }

  verificarSesionAdmin() {
    const datos = localStorage.getItem('usuarioLogueado');
    
    if (datos) {
      this.perfil = JSON.parse(datos);
      
      if (this.perfil.rol !== 'ADMIN') {
        console.warn("Acceso denegado: Se requiere rol de Administrador.");
        this.ruta.navigate(['/login']);
      }
    } else {
      this.ruta.navigate(['/login']);
    }
  }

  /**
   * Navegación dinámica
   * Ahora soporta 'productos' y cualquier ruta hija de principal-admin
   */
  irA(seccion: string) {
    if (seccion === 'dashboard') {
      this.ruta.navigate(['/principal-admin']);
    } else {
      // 🚩 Esto navegará a /principal-admin/inicio, /principal-admin/usuarios o /principal-admin/productos
      this.ruta.navigate([`/principal-admin/${seccion}`]);
    }
  }

  cargarTotalInventario(): void {
    this.cargandoInventario = true;
    this.productoService.getLista().subscribe({
      next: (productos) => {
        this.totalInventario = productos.reduce((sum, producto) => sum + (producto.stock ?? 0), 0);
        this.cargandoInventario = false;
        this.cdr.detectChanges(); // Forzar detección de cambios
      },
      error: (err) => {
        console.error('Error cargando productos para inventario:', err);
        this.totalInventario = 0;
        this.cargandoInventario = false;
        this.cdr.detectChanges(); // Forzar detección de cambios
      }
    });
  }

  cargarTotalUsuarios(): void {
    this.cargandoUsuarios = true;
    this.usuarioService.getUsuarios().subscribe({
      next: (usuarios) => {
        this.totalUsuarios = usuarios.length;
        this.cargandoUsuarios = false;
        this.cdr.detectChanges(); // Forzar detección de cambios
      },
      error: (err) => {
        console.error('Error cargando usuarios:', err);
        this.totalUsuarios = 0;
        this.cargandoUsuarios = false;
        this.cdr.detectChanges(); // Forzar detección de cambios
      }
    });
  }

  cargarTotalPedidosPendientes(): void {
    this.cargandoPedidosPendientes = true;
    this.pedidoService.getLista().subscribe({
      next: (pedidos) => {
        this.totalPedidosPendientes = pedidos.filter(pedido => pedido.estado === 'pendiente').length;
        this.cargandoPedidosPendientes = false;
        this.cdr.detectChanges(); // Forzar detección de cambios
      },
      error: (err) => {
        console.error('Error cargando pedidos pendientes:', err);
        this.totalPedidosPendientes = 0;
        this.cargandoPedidosPendientes = false;
        this.cdr.detectChanges(); // Forzar detección de cambios
      }
    });
  }

  cargarCrecimientoSemanal(): void {
    this.cargandoCrecimiento = true;
    this.pedidoService.getLista().subscribe({
      next: (pedidos) => {
        const hoy = new Date();
        const inicioSemanaActual = new Date(hoy);
        inicioSemanaActual.setDate(hoy.getDate() - 6);

        const finSemanaAnterior = new Date(hoy);
        finSemanaAnterior.setDate(hoy.getDate() - 7);
        const inicioSemanaAnterior = new Date(hoy);
        inicioSemanaAnterior.setDate(hoy.getDate() - 13);

        const ventasSemanaActual = pedidos
          .filter(pedido => this.fechaEnRango(pedido.fecha, inicioSemanaActual, hoy))
          .reduce((sum, pedido) => sum + pedido.total, 0);

        const ventasSemanaAnterior = pedidos
          .filter(pedido => this.fechaEnRango(pedido.fecha, inicioSemanaAnterior, finSemanaAnterior))
          .reduce((sum, pedido) => sum + pedido.total, 0);

        this.crecimientoSemanal = this.calcularCrecimiento(ventasSemanaActual, ventasSemanaAnterior);
        this.cargandoCrecimiento = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error calculando crecimiento semanal:', err);
        this.crecimientoSemanal = 0;
        this.cargandoCrecimiento = false;
        this.cdr.detectChanges();
      }
    });
  }

  private fechaEnRango(fechaIso: string, inicio: Date, fin: Date): boolean {
    const fecha = new Date(fechaIso);
    return fecha >= inicio && fecha <= fin;
  }

  private calcularCrecimiento(actual: number, anterior: number): number {
    if (anterior <= 0) {
      return actual <= 0 ? 0 : 100;
    }
    return Math.round(((actual - anterior) / anterior) * 100);
  }

  cerrarSesion() {
    this.perfil = null; 
    localStorage.removeItem('usuarioLogueado'); // Limpieza extra de seguridad
    this.authGoogle.logout(); 
  }
}