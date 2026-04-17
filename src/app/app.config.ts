import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideOAuthClient } from 'angular-oauth2-oidc';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes), 
    provideHttpClient(), // Habilita HttpClient en toda la app
    provideOAuthClient(), // Configuración para OAuth
    provideClientHydration(withEventReplay()), // Para Server Side Rendering (SSR)
    // provideBrowserGlobalErrorListeners() // Asegúrate de que esta función sea de una librería que instalaste
  ]
};