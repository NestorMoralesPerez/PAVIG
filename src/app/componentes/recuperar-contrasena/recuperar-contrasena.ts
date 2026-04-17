import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UsuarioService } from '../../servicios/usuario';

@Component({
  selector: 'app-recuperar-contrasena',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './recuperar-contrasena.html',
  styleUrls: ['./recuperar-contrasena.css']
})
export class RecuperarContrasena implements OnInit {
  private userSer = inject(UsuarioService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  correo: string = '';
  codigo: string = '';
  nuevaContrasena: string = '';
  paso: 'solicitar' | 'restablecer' = 'solicitar';
  mensaje: string = '';
  error: string = '';

  ngOnInit() {
    this.route.queryParamMap.subscribe(params => {
      const correoQuery = params.get('correo');
      if (correoQuery) {
        this.correo = correoQuery;
        this.paso = 'restablecer';
      }
    });
  }

  solicitarCodigo() {
    this.error = '';
    this.mensaje = '';
    if (!this.correo) {
      this.error = 'Ingresa tu correo primero.';
      return;
    }

    this.userSer.solicitarRecuperacionCorreo(this.correo).subscribe({
      next: (res: any) => {
        this.router.navigate(['/recuperar-contrasena'], { queryParams: { correo: this.correo } });
        this.mensaje = 'Código enviado. Revisa tu correo y completa el siguiente paso.';
        this.paso = 'restablecer';
      },
      error: (err: any) => {
        this.error = err.error?.message || 'No se pudo enviar el correo. Verifica el correo.';
      }
    });
  }

  restablecer() {
    this.error = '';
    this.mensaje = '';
    if (!this.codigo || !this.nuevaContrasena) {
      this.error = 'Ingresa el código y la nueva contraseña.';
      return;
    }

    this.userSer.restablecerContrasena(this.correo, this.codigo, this.nuevaContrasena).subscribe({
      next: (res: any) => {
        this.mensaje = 'Contraseña actualizada con éxito. Ya puedes iniciar sesión.';
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err: any) => {
        this.error = err.error?.message || 'Código inválido, expirado o error en el servidor.';
      }
    });
  }

  volverLogin() {
    this.router.navigate(['/login']);
  }
}
