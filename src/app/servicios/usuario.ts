import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {
  
  private http = inject(HttpClient);
  private url = 'http://localhost:8080/usuarios'; 

  private usuarioActualizadoSubject = new BehaviorSubject<any>(this.obtenerUsuarioLocal());
  public usuarioActualizado$ = this.usuarioActualizadoSubject.asObservable();

  obtenerUsuarioLocal(): any {
    const datos = localStorage.getItem('usuarioLogueado');
    if (!datos) {
      return null;
    }
    try {
      return JSON.parse(datos);
    } catch {
      return null;
    }
  }

  // 1. LOGIN TRADICIONAL
  login(credenciales: any): Observable<any> {
    return this.http.post(`${this.url}/login`, credenciales);
  }

  // 2. OBTENER LISTA
  getUsuarios(): Observable<any[]> {
    return this.http.get<any[]>(`${this.url}/listar`);
  }

  // 3. REGISTRAR (Llamada inicial que activa el primer correo)
  registrarUsuario(usuario: any): Observable<any> {
    const datosParaGuardar = {
      nombre: usuario.nombre?.trim(),
      usuario: usuario.usuario?.trim(),
      correo: usuario.correo?.trim(),
      contrasena: usuario.contrasena,
      rol: usuario.rol || 'USUARIO'
    };

    console.log('UsuarioService.registrarUsuario payload:', datosParaGuardar);
    return this.http.post(`${this.url}/guardar`, datosParaGuardar);
  }

  // 4. VERIFICAR CÓDIGO
  verificarCodigo(correo: string, codigo: string): Observable<any> {
    const payload = { 
      correo: correo.trim(), 
      codigo: parseInt(codigo.trim(), 10) // Convertir a número si el backend lo espera
    };
    console.log('UsuarioService.verificarCodigo payload:', payload);
    return this.http.post(`${this.url}/verificar-codigo`, payload);
  }

  // 🚩 8. REENVIAR CÓDIGO (Este es el que te faltaba para el botón "Reenviar")
  // Simplemente vuelve a llamar a 'guardar' con los datos básicos
  // Gracias a la reversión en Java, esto no duplicará el usuario
  reenviarCodigo(usuario: any): Observable<any> {
    return this.http.post(`${this.url}/guardar`, usuario);
  }

  // 5. ACTUALIZAR
  actualizarUsuario(usuario: any): Observable<any> {
    const id = usuario.id_usuario;
    return this.http.put(`${this.url}/actualizar/${id}`, usuario);
  }

  subirFotoPerfil(id: number, imagen: File): Observable<any> {
    const formData = new FormData();
    formData.append('imagen', imagen);
    return this.http.post(`${this.url}/${id}/subir-foto`, formData);
  }

  emitirUsuarioActualizado(usuario: any) {
    this.usuarioActualizadoSubject.next(usuario);
  }

  // 5.1 PROMOVER A ADMIN
  promoverAAdmin(correo: string): Observable<any> {
    return this.http.put(`${this.url}/promover-admin/${encodeURIComponent(correo)}`, {});
  }

  // 5.2 RECUPERAR CONTRASEÑA
  solicitarRecuperacionCorreo(correo: string): Observable<any> {
    return this.http.post(`${this.url}/recuperar-contrasena`, { correo });
  }

  // 5.3 RESTABLECER CONTRASEÑA
  restablecerContrasena(correo: string, codigo: string, nuevaContrasena: string): Observable<any> {
    return this.http.post(`${this.url}/restablecer-contrasena`, { correo, codigo, nuevaContrasena });
  }

  // 6. ELIMINAR
  eliminarUsuario(id: number): Observable<any> {
    return this.http.delete(`${this.url}/eliminar/${id}`);
  }

  // 7. BUSCAR POR CORREO
  buscarPorCorreo(correo: string): Observable<any> {
    return this.http.get(`${this.url}/buscar-por-correo/${correo}`);
  }
}