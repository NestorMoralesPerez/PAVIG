import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UsuarioService } from '../../servicios/usuario'; // Verifica que la ruta a tu servicio sea correcta

@Component({
  selector: 'app-verificar-codigo',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './verificar-codigo.html',
  styleUrl: './verificar-codigo.css',
})
export class VerificarCodigo implements OnInit {
  // Inyectamos las herramientas necesarias
  private userSer = inject(UsuarioService);
  private router = inject(Router);

  // Variables para la pantalla
  correo: string = '';
  codigoIngresado: string = '';
  errorMensaje: string = '';
  mostrarModalExito = false;
  mostrarModalError = false;
  mensajeExito = '¡Cuenta activada con éxito! Ya puedes iniciar sesión.';
  mensajeError = '';
  private redirectTimer?: number;

  ngOnInit() {
    // Al cargar la pantalla, buscamos el correo que guardamos en el registro
    const emailSaved = localStorage.getItem('correo_pendiente');
    
    console.log('Correo obtenido del localStorage:', emailSaved);
    
    if (emailSaved) {
      this.correo = emailSaved;
      console.log('Correo asignado:', this.correo);
    } else {
      // Si no hay correo (alguien entró a la mala), lo regresamos al registro
      console.warn('No se encontró correo en localStorage, redirigiendo a registro');
      this.router.navigate(['/registro']);
    }
  }

  // Se ejecuta cuando el usuario le da al botón "Activar mi Cuenta"
  confirmar() {
    this.errorMensaje = '';

    // Validaciones adicionales
    if (!this.correo || !this.correo.trim()) {
      this.errorMensaje = 'No se encontró el correo electrónico. Regístrate nuevamente.';
      return;
    }

    if (!this.codigoIngresado || this.codigoIngresado.length !== 6) {
      this.errorMensaje = 'El código debe tener exactamente 6 dígitos.';
      return;
    }

    // Asegurarse de que el código sea solo números
    const codigoNumerico = this.codigoIngresado.trim();
    if (!/^\d{6}$/.test(codigoNumerico)) {
      this.errorMensaje = 'El código debe contener solo números.';
      return;
    }

    console.log('Verificando código - Correo:', this.correo, 'Código:', codigoNumerico);

    this.userSer.verificarCodigo(this.correo.trim(), codigoNumerico).subscribe({
      next: (res: any) => {
        console.log('Verificación exitosa:', res);
        // Limpiamos el correo temporal
        localStorage.removeItem('correo_pendiente');
        
        // Mostramos el modal de éxito
        this.mostrarModalExito = true;
        this.errorMensaje = '';
        this.redirectTimer = window.setTimeout(() => this.aceptarModal(), 2500);
      },
      error: (err: any) => {
        console.error('Error en verificación:', err);
        console.error('Error body:', err.error);

        this.mensajeError = err.error?.message || 'El código es incorrecto o ya expiró. Revisa tu Gmail.';
        this.mostrarModalError = true;
      }
    });
  }

  // Método para aceptar el modal y navegar al login
  aceptarModal() {
    this.mostrarModalExito = false;
    if (this.redirectTimer) {
      window.clearTimeout(this.redirectTimer);
      this.redirectTimer = undefined;
    }
    this.router.navigate(['/login']);
  }

  aceptarModalError() {
    this.mostrarModalError = false;
  }

  // Método opcional para limpiar el error mientras escribe
  limpiarError() {
    this.errorMensaje = '';
  }

  // Si quieres agregar la función de reenviar el código después
  reenviarCodigo() {
    alert('Reenviando código a ' + this.correo + '...');
    // Aquí podrías llamar a un método de tu service que dispare el correo de nuevo
  }
}