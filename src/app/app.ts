import { Component, inject } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Navbar } from './componentes/navbar/navbar';
import { Sidebar } from './componentes/sidebar/sidebar';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, Navbar, Sidebar], 
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App { 
  private router = inject(Router);
  
  mostrarNavbar = true;
  mostrarSidebar = false;

  constructor() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      const url = event.urlAfterRedirects;

      // 1. Ocultar Navbar en Login y Registro
      const rutasSinNavbar = ['/login', '/registro', '/verificar-codigo'];
      this.mostrarNavbar = !rutasSinNavbar.includes(url);

      // 2. Mostrar Sidebar solo en rutas de administración
      this.mostrarSidebar = url.startsWith('/principal-admin') ||
                            url.startsWith('/gestion-') ||
                            url.startsWith('/reportes');
      
      console.log('Ruta activa:', url, '| Sidebar:', this.mostrarSidebar);
    });
  }
}