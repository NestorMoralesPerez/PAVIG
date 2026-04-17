import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router'; 
import { UsuarioService } from '../../servicios/usuario';

@Component({
  selector: 'app-gestion-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gestion-usuarios.html',
  styleUrl: './gestion-usuarios.css',
})
export class GestionUsuarios implements OnInit {
  
  private userSer = inject(UsuarioService);
  private router = inject(Router); 
  private cd = inject(ChangeDetectorRef); 
  
  listaUsuarios: any[] = []; 
  mostrarFormulario: boolean = false; 
  editando: boolean = false; 

  // 🚩 Objeto sincronizado con Usuario.java y gestion-usuarios.html
  nuevoUsuario: any = {
    id_usuario: null,
    nombre: '',
    usuario: '', 
    correo: '',
    contrasena: '', // Cambiado de 'password' a 'contrasena' para coincidir con Java
    rol: 'USUARIO'
  };

  ngOnInit(): void {
    this.obtenerUsuarios(); 
    this.userSer.usuarioActualizado$.subscribe(() => {
      this.obtenerUsuarios();
    });
  }

  obtenerUsuarios() {
    this.userSer.getUsuarios().subscribe({
      next: (res: any) => { 
        this.listaUsuarios = res;
        this.cd.detectChanges(); 
      },
      error: (err: any) => { 
        console.error('Error al obtener usuarios:', err);
      }
    });
  }

  abrirModalCrear() {
    this.editando = false; 
    this.limpiarFormulario();
    this.mostrarFormulario = true; // Forzamos a que se vea el panel
  }

  registrarDesdeGestion() {
    if (this.editando) {
      // ✏️ Lógica para ACTUALIZAR
      this.userSer.actualizarUsuario(this.nuevoUsuario).subscribe({
        next: () => {
          alert('¡Usuario actualizado con éxito!');
          this.finalizarAccion();
        },
        error: (err: any) => {
          console.error('Error al actualizar:', err);
          alert('No se pudo actualizar el usuario.');
        }
      });
    } else {
      // ➕ Lógica para CREAR nuevo
      this.userSer.registrarUsuario(this.nuevoUsuario).subscribe({
        next: () => {
          
          this.finalizarAccion();
        },
        error: (err: any) => {
          console.error('Error al registrar:', err);
          alert('No se pudo guardar el usuario.');
        }
      });
    }
  }

  finalizarAccion() {
    this.mostrarFormulario = false; 
    this.editando = false;
    this.limpiarFormulario();
    this.obtenerUsuarios();
  }

  limpiarFormulario() {
    this.nuevoUsuario = { 
      id_usuario: null, 
      nombre: '', 
      usuario: '', 
      correo: '', 
      contrasena: '', 
      rol: 'USUARIO' 
    };
  }

  editar(usuario: any) {
    this.editando = true; 
    this.mostrarFormulario = true; 
    
    // ✅ Mapeo exacto de los datos que vienen de la fila (BD)
    this.nuevoUsuario = { 
      id_usuario: usuario.id_usuario,
      nombre: usuario.nombre,
      usuario: usuario.usuario, 
      correo: usuario.correo,
      contrasena: '', // La contraseña se deja vacía por seguridad al editar
      rol: usuario.rol 
    };
    
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
  }

  eliminar(id_usuario: number) { 
    if (confirm('¿Estás seguro de que deseas eliminar permanentemente a este usuario?')) {
      this.userSer.eliminarUsuario(id_usuario).subscribe({
        next: () => {
          alert('Eliminado correctamente');
          this.obtenerUsuarios(); 
        },
        error: (err: any) => {
          console.error('Error al eliminar:', err);
          alert('Error al intentar eliminar el usuario.');
        }
      });
    }
  }
}