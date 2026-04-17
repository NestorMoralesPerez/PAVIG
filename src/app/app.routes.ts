import { Routes, Router, CanActivate } from '@angular/router'; 
import { inject } from '@angular/core';
import { Login } from './componentes/login/login'; 
import { Registro } from './componentes/registro/registro'; 
import { Principal } from './componentes/principal/principal'; 
import { GestionUsuarios } from './componentes/gestion-usuarios/gestion-usuarios';
import { VerificarCodigo } from './componentes/verificar-codigo/verificar-codigo'; 
import { Tienda } from './componentes/tienda/tienda'; 
import { Nosotros } from './componentes/nosotros/nosotros';
import { CarritoComponent } from './componentes/carrito/carrito';
import { GestionProductos } from './componentes/gestion-productos/gestion-productos'; 
import { PrincipalAdmin } from './componentes/principal-admin/principal-admin';
import { Exito } from './componentes/exito/exito';
import { GestionPedidos } from './componentes/gestion-pedidos/gestion-pedidos';
import { GestionProveedores } from './componentes/gestion-proveedores/gestion-proveedores';
import { Reportes } from './componentes/reportes/reportes';
import { RecuperarContrasena } from './componentes/recuperar-contrasena/recuperar-contrasena';
import { SeguimientoPedidoComponent } from './componentes/seguimiento-pedido/seguimiento-pedido.component';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {
  constructor(private router: Router) {}

  canActivate(): boolean {
    const datos = localStorage.getItem('usuarioLogueado');
    if (datos) {
      const user = JSON.parse(datos);
      if (user.rol === 'ADMIN') return true;
    }
    this.router.navigate(['/login']);
    return false;
  }
}

export const routes: Routes = [
  // 1. Rutas Públicas
  { path: 'login', component: Login },
  { path: 'registro', component: Registro },
  { path: 'verificar-codigo', component: VerificarCodigo },
  { path: 'principal', component: Principal },
  { path: 'tienda', component: Tienda },
  { path: 'nosotros', component: Nosotros },
  { path: 'carrito', component: CarritoComponent },
  { path: 'exito', component: Exito },
  { path: 'editar-usuario', component: EditarUsuario },
  { path: 'seguimiento-pedido', component: SeguimientoPedidoComponent },

  // 2. Rutas de Administración (Aquí activamos el Sidebar)
  // Añadimos 'principal-admin' para que la lógica de url.includes('admin') funcione
  { 
    path: 'principal-admin', 
    component: PrincipalAdmin, 
    canActivate: [AdminGuard] 
  },
  { 
    path: 'gestion-usuarios', 
    component: GestionUsuarios, 
    canActivate: [AdminGuard] 
  },
  { 
    path: 'gestion-productos', 
    component: GestionProductos, 
    canActivate: [AdminGuard] 
  },
  { 
    path: 'gestion-pedidos', 
    component: GestionPedidos, 
    canActivate: [AdminGuard] 
  },
  { 
    path: 'gestion-proveedores', 
    component: GestionProveedores, 
    canActivate: [AdminGuard] 
  },
  { 
    path: 'reportes', 
    component: Reportes, 
    canActivate: [AdminGuard] 
  },
  { 
    path: 'recuperar-contrasena', 
    component: RecuperarContrasena 
  },

  // 3. Redirecciones y Errores
  { path: '', redirectTo: 'principal', pathMatch: 'full' }, 
  { path: '**', redirectTo: 'principal' }
];