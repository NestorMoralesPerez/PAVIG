import { Component, inject, OnInit, ViewEncapsulation } from '@angular/core'; // 1. Importamos ViewEncapsulation
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UsuarioService } from '../../servicios/usuario'; 
import { AuthGoogle } from '../../servicios/auth-google'; 

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.html',
  styleUrls: ['./login.css'], // 2. Asegúrate de que esta ruta sea correcta
  encapsulation: ViewEncapsulation.None, // 3. Esto rompe la "barrera" de Bootstrap
})
export class Login implements OnInit {
  private userSer = inject(UsuarioService); 
  private router = inject(Router);
  private authGoogle = inject(AuthGoogle); 

  loginData = { correo: '', contrasena: '' };
  errorMensaje: string = '';

  ngOnInit() {
    const perfilGoogle = this.authGoogle.getPerfil();
    console.log("Perfil recibido de Google:", perfilGoogle); 
    
    if (perfilGoogle) {
      const emailGoogle = perfilGoogle['email'];
      console.log('Validando correo de Google en BD:', emailGoogle);

      this.userSer.buscarPorCorreo(emailGoogle).subscribe({
        next: (res: any) => {
          localStorage.setItem('usuarioLogueado', JSON.stringify(res));
          this.redirigirSegunRol(res.rol);
        },
        error: (err) => {
          console.log('Usuario nuevo detectado. Registrando en MySQL...');
          
          const nuevoUsuario = {
            nombre: perfilGoogle['name'],
            usuario: perfilGoogle['given_name'] || 'UsuarioGoogle', 
            correo: emailGoogle,
            contrasena: 'google_auth_account', 
            rol: 'USUARIO' 
          };

          this.userSer.registrarUsuario(nuevoUsuario).subscribe({
            next: (usuarioGuardado) => {
              console.log('¡Auto-registro exitoso!', usuarioGuardado);
              localStorage.setItem('usuarioLogueado', JSON.stringify(usuarioGuardado));
              this.router.navigate(['/principal']);
            },
            error: (errorReg) => {
              console.error('Error al auto-registrar:', errorReg);
              localStorage.setItem('usuarioLogueado', JSON.stringify(nuevoUsuario));
              this.router.navigate(['/principal']);
            }
          });
        }
      });
    }
  }

  private redirigirSegunRol(rol: string) {
    if (rol === 'ADMIN') {
      this.router.navigate(['/principal-admin']);
    } else {
      this.router.navigate(['/principal']);
    }
  }

  iniciarSesion() {
    this.errorMensaje = '';
    this.userSer.login(this.loginData).subscribe({
      next: (res: any) => {
        if (res) {
          localStorage.setItem('usuarioLogueado', JSON.stringify(res));
          this.redirigirSegunRol(res.rol);
        }
      },
      error: (err: any) => {
        this.errorMensaje = err.status === 401 ? 'Correo o contraseña incorrectos' : 'Error de servidor';
      }
    });
  }

  loginConGoogle() {
    this.authGoogle.login();
  }
}