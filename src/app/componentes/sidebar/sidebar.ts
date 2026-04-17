import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router'; // 🚩 Importante para la navegación
import { AuthGoogle } from '../../servicios/auth-google';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule], // 🚩 Agregamos RouterModule aquí
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class Sidebar {
  private router = inject(Router);
  private authGoogle = inject(AuthGoogle);

  salir() {
    if (confirm('¿Cerrar sesión en NJ Systems?')) {
      this.authGoogle.logout();
      this.router.navigate(['/login']);
    }
  }
}
