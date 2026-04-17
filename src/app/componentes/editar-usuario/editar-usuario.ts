import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UsuarioService } from '../../servicios/usuario';
import { Mapa } from '../mapa/mapa';

@Component({
  selector: 'app-editar-usuario',
  imports: [FormsModule, CommonModule, Mapa],
  templateUrl: './editar-usuario.html',
  styleUrl: './editar-usuario.css',
})
export class EditarUsuario implements OnInit {
  private userSer = inject(UsuarioService);
  private router = inject(Router);

  usuario: any = {
    nombre: '',
    usuario: '',
    correo: '',
    rol: ''
  };

  imagenSeleccionada: File | null = null;
  previewUrl: string | null = null;
  uploadError: string = '';
  uploadSuccess: string = '';
  cargandoImagen: boolean = false;

  nombreOriginal: string = '';
  errorMensaje: string = '';
  exitoMensaje: string = '';
  mostrarModalExito: boolean = false;
  cargando: boolean = false;

  ngOnInit() {
    const usuarioLogueado = localStorage.getItem('usuarioLogueado');
    if (usuarioLogueado) {
      this.usuario = JSON.parse(usuarioLogueado);
      this.nombreOriginal = this.usuario.nombre;
      this.previewUrl = this.usuario.imagenUrl || null;
    } else {
      this.router.navigate(['/login']);
    }
  }

  actualizar() {
    this.errorMensaje = '';
    this.exitoMensaje = '';
    this.cargando = true;

    const usuarioLogueado = localStorage.getItem('usuarioLogueado');
    if (!usuarioLogueado) {
      this.router.navigate(['/login']);
      return;
    }

    const usuarioActual = JSON.parse(usuarioLogueado);
    const usuarioParaActualizar = {
      id_usuario: usuarioActual.id_usuario,
      nombre: this.usuario.nombre,
      usuario: this.usuario.usuario,
      correo: usuarioActual.correo,
      rol: usuarioActual.rol
    };

    console.log('Enviando al backend:', usuarioParaActualizar);

    this.userSer.actualizarUsuario(usuarioParaActualizar).subscribe({
      next: (res: any) => {
        const actualizado = res && res.usuario ? res.usuario : res || usuarioParaActualizar;
        
        const usuarioFinal = {
          id_usuario: actualizado.id_usuario || usuarioActual.id_usuario,
          nombre: actualizado.nombre || this.usuario.nombre,
          usuario: actualizado.usuario || this.usuario.usuario,
          correo: usuarioActual.correo,
          rol: usuarioActual.rol,
          imagenUrl: actualizado.imagenUrl || usuarioActual.imagenUrl || this.usuario.imagenUrl
        };
        
        this.usuario = usuarioFinal;
        localStorage.setItem('usuarioLogueado', JSON.stringify(usuarioFinal));
        this.userSer.emitirUsuarioActualizado(usuarioFinal);
        this.previewUrl = usuarioFinal.imagenUrl || this.previewUrl;
        this.mostrarModalExito = true;
        this.cargando = false;
      },
      error: (err: any) => {
        console.error('Error al actualizar:', err);
        this.errorMensaje = 'Error al actualizar la información.';
        this.cargando = false;
      }
    });
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      this.imagenSeleccionada = null;
      return;
    }
    this.imagenSeleccionada = input.files[0];
    this.previewUrl = URL.createObjectURL(this.imagenSeleccionada);
    this.uploadError = '';
    this.uploadSuccess = '';
  }

  subirFotoPerfil() {
    this.uploadError = '';
    this.uploadSuccess = '';

    if (!this.imagenSeleccionada) {
      this.uploadError = 'Selecciona una imagen antes de subir.';
      return;
    }

    const usuarioLogueado = localStorage.getItem('usuarioLogueado');
    if (!usuarioLogueado) {
      this.router.navigate(['/login']);
      return;
    }

    const usuarioActual = JSON.parse(usuarioLogueado);
    this.cargandoImagen = true;

    this.userSer.subirFotoPerfil(usuarioActual.id_usuario, this.imagenSeleccionada).subscribe({
      next: (res: any) => {
        const imagenUrl = res?.imagenUrl || res?.secure_url;
        if (imagenUrl) {
          this.usuario.imagenUrl = imagenUrl;
          this.previewUrl = imagenUrl;
          const actualizado = {
            ...usuarioActual,
            imagenUrl
          };
          localStorage.setItem('usuarioLogueado', JSON.stringify(actualizado));
          this.userSer.emitirUsuarioActualizado(actualizado);
          this.uploadSuccess = 'Foto de perfil subida correctamente.';
          this.imagenSeleccionada = null;
        } else {
          this.uploadError = 'No se recibió la URL de la imagen.';
        }
        this.cargandoImagen = false;
      },
      error: (err: any) => {
        console.error('Error al subir foto de perfil:', err);
        this.uploadError = 'Error al subir la imagen. Intenta de nuevo.';
        this.cargandoImagen = false;
      }
    });
  }

  aceptarYRecargar() {
    this.mostrarModalExito = false;
    window.location.reload();
  }
}
