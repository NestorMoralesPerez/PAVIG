import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router'; 
import { AuthGoogle } from '../../servicios/auth-google'; 

@Component({
  selector: 'app-principal',
  standalone: true,
  imports: [CommonModule, RouterModule], 
  templateUrl: './principal.html',
  styleUrl: './principal.css',
})
export class Principal implements OnInit {
  // Cambiamos a inyección por constructor o mantenemos inject, 
  // pero asegúrate de que 'ruta' sea public para que el HTML lo vea.
  public ruta = inject(Router); 
  private authGoogle = inject(AuthGoogle); 
  
  perfil: any = null;

  // Propiedades para el carrusel de imágenes
  imagenes: string[] = ['/1.jpeg', '/2.jpeg', '/3.jpeg', '/4.jpeg'];
  imagenActual: number = 0;

  ngOnInit(): void {
    this.obtenerSesionLocal();
  }

  obtenerSesionLocal() {
    const datos = localStorage.getItem('usuarioLogueado');
    if (datos) {
      try {
        this.perfil = JSON.parse(datos);
        // Si es ADMIN, lo mandamos a su panel.
        // Nota: Si quieres que el ADMIN también vea la tienda, podrías comentar esta línea.
        if (this.perfil.rol === 'ADMIN') {
          this.ruta.navigate(['/principal-admin']);
        }
      } catch (error) {
        this.perfil = null;
        localStorage.removeItem('usuarioLogueado');
      }
    }
  }

  cerrarSesion() {
    this.perfil = null;
    this.authGoogle.logout(); 
    this.ruta.navigate(['/principal']); // Navegación SPA tras cerrar sesión
  }

  /**
   * Mantén esta función para los botones que requieren LÓGICA 
   * (como verificar si está logueado antes de ir a una sección).
   */
  irA(seccion: string) {
    // Si ya usas routerLink en el HTML para "tienda" e "inicio", 
    // esta función solo se activará para botones especiales como "RESERVA AHORA".

    if (!this.perfil && (seccion === 'perfil' || seccion === 'productos')) {
      this.ruta.navigate(['/login']);
      return;
    }

    // Navegación interna sin recarga
    const rutas: { [key: string]: string } = {
      'login': '/login',
      'registro': '/registro',
      'principal': '/principal',
      'tienda': '/tienda',
      'productos': '/productos',
      'perfil': '/perfil-cliente'
    };

    const destino = rutas[seccion] || '/principal';
    this.ruta.navigate([destino]);

    // Solo hacemos scroll si volvemos al inicio para que no se sienta brusco
    if (destino === '/principal') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  // Métodos para navegación del carrusel
  siguienteImagen() {
    this.imagenActual = (this.imagenActual + 1) % this.imagenes.length;
  }

  anteriorImagen() {
    this.imagenActual = this.imagenActual === 0 ? this.imagenes.length - 1 : this.imagenActual - 1;
  }

  irAImagen(index: number) {
    if (index >= 0 && index < this.imagenes.length) {
      this.imagenActual = index;
    }
  }
}