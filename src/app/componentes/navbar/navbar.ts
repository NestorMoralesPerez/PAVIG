import { Component, EventEmitter, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthGoogle } from '../../servicios/auth-google';
import { CarritoService } from '../../servicios/carrito';
import { UsuarioService } from '../../servicios/usuario';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar implements OnInit {
  @Output() toggleSidebar = new EventEmitter<void>();

  public ruta = inject(Router);
  private authGoogle = inject(AuthGoogle);
  private carritoService = inject(CarritoService);
  private usuarioService = inject(UsuarioService);
  
  perfil: any = null;
  esAdmin: boolean = false;
  cantidadItems: number = 0;

  ngOnInit(): void {
    this.obtenerSesion();
    this.usuarioService.usuarioActualizado$.subscribe((usuario: any) => {
      if (usuario) {
        this.perfil = usuario;
        this.esAdmin = usuario.rol === 'ADMIN';
      }
    });
    this.carritoService.getCantidadItems().subscribe(cantidad => {
      this.cantidadItems = cantidad;
    });
  }

  obtenerSesion() {
    const datos = localStorage.getItem('usuarioLogueado');
    if (datos) {
      try {
        this.perfil = JSON.parse(datos);
        this.esAdmin = (this.perfil && this.perfil.rol === 'ADMIN');
      } catch (e) {
        console.error("Error leyendo la sesión", e);
        this.perfil = null;
        this.esAdmin = false;
      }
    }
  }

  cerrarSesion() {
    this.authGoogle.logout();
    this.perfil = null;
    this.esAdmin = false;
  }
}