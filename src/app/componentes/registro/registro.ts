import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UsuarioService } from '../../servicios/usuario';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css'
})
export class Registro {
  private userSer = inject(UsuarioService); 
  private router = inject(Router);

  usuario = {
    nombre: '',
    usuario: '',   
    correo: '',    
    contrasena: '',
    rol: 'USUARIO' 
  };

  errorMensaje: string = '';
  mostrarModalExito = false;
  mostrarModalError = false;
  mensajeExito = '¡Cuenta creada! Revisa tu correo para el código de activación.';
  mensajeError = '';
  cargando = false;
  private redirectTimer?: number;

  registrar() {
    this.errorMensaje = '';

    const usuarioParaGuardar = {
      nombre: this.usuario.nombre?.trim(),
      usuario: this.usuario.usuario?.trim(),
      correo: this.usuario.correo?.trim(),
      contrasena: this.usuario.contrasena,
      rol: this.usuario.rol || 'USUARIO'
    };

    if (!usuarioParaGuardar.nombre || !usuarioParaGuardar.usuario || !usuarioParaGuardar.correo || !usuarioParaGuardar.contrasena) {
      this.errorMensaje = 'Todos los campos son obligatorios.';
      return;
    }

    console.log('Registrando usuario:', usuarioParaGuardar);
    this.cargando = true;

    this.userSer.registrarUsuario(usuarioParaGuardar).subscribe({
      next: (res: any) => {
        this.cargando = false;
        localStorage.setItem('correo_pendiente', this.usuario.correo);
        this.mostrarModalExito = true;
        this.errorMensaje = '';
        this.redirectTimer = window.setTimeout(() => this.aceptarModal(), 2500);
      },
      error: (err: any) => {
        this.cargando = false;
        console.error('Error capturado:', err);
        console.error('Error body:', err.error);
        this.mensajeError = err.error?.message || err.error || err.statusText || `Error ${err.status}: problema en el backend.`;
        this.mostrarModalError = true;
      }
    });
  }

  aceptarModal() {
    this.mostrarModalExito = false;
    if (this.redirectTimer) {
      window.clearTimeout(this.redirectTimer);
      this.redirectTimer = undefined;
    }
    this.router.navigate(['/verificar-codigo']);
  }

  aceptarModalError() {
    this.mostrarModalError = false;
  }
}