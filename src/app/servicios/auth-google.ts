import { Injectable, inject, PLATFORM_ID } from '@angular/core'; 
import { isPlatformBrowser } from '@angular/common'; 
import { AuthConfig, OAuthService } from 'angular-oauth2-oidc'; 

@Injectable({
  providedIn: 'root', 
})
export class AuthGoogle {

  private platformId = inject(PLATFORM_ID); 

  constructor(private oAuthServ: OAuthService) { 
    if (isPlatformBrowser(this.platformId)) { 
      this.InicializarGoogleAuth(); 
    }
  }

  async InicializarGoogleAuth() {
    const config: any = {
      issuer: 'https://accounts.google.com', 
      strictDiscoveryDocumentValidation: false, 
      clientId: '793050243848-4vddvboc3iulg4o53s4qgl75d0j6qgjh.apps.googleusercontent.com', 
      redirectUri: window.location.origin + '/login', 
      scope: 'openid profile email', 
      responseType: 'token id_token',
      showDebugInformation: true,
      customParameters: {
        prompt: 'select_account' 
      }
    };

    this.oAuthServ.configure(config as AuthConfig); 
    // Intentamos cargar e iniciar sesión si el usuario ya viene de regreso
    await this.oAuthServ.loadDiscoveryDocumentAndTryLogin(); 
  }

  // --- 🚩 AQUÍ ESTÁ EL TRUCO PARA EL PRIMER CLIC ---
async login() {
  try {
    // 1. Forzamos la carga y esperamos a que termine sí o sí
    await this.oAuthServ.loadDiscoveryDocument();
    
    // 2. Verificamos si el documento de descubrimiento ya es válido
    if (this.oAuthServ.hasValidIdToken() || this.oAuthServ.discoveryDocumentLoaded) {
      this.oAuthServ.initLoginFlow();
    } else {
      // 3. Si por algo falló la carga rápida, reintentamos una vez más y lanzamos
      this.oAuthServ.loadDiscoveryDocumentAndLogin();
    }
  } catch (error) {
    console.error("Error en el flujo de inicio de sesión:", error);
    // 4. Último recurso: el método combinado de la librería
    this.oAuthServ.loadDiscoveryDocumentAndLogin();
  }
}

  logout() {
    this.oAuthServ.logOut(); 
    localStorage.clear(); 
    sessionStorage.clear();
    window.location.href = '/login'; 
  }

  getPerfil() {
    return this.oAuthServ.getIdentityClaims(); 
  }
}