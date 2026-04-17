import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class Geolocalizacion {

  // Corregido: 'constructor' con r
  constructor() {}

  obtenerUbicacion(): Promise<any> {
    return new Promise((resolve, reject) => {
      
      // 1. Verificar soporte del navegador
      if (!navigator.geolocation) {
        reject("Tu navegador no puede detectar la ubicación. Actualiza tu navegador o usa uno más moderno.");
        return; // Detenemos la ejecución aquí
      }

      // 2. Intentar obtener la posición actual
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitud: position.coords.latitude,
            longitud: position.coords.longitude,
            precision: position.coords.accuracy
          });
        },
        (error) => {
          // Manejo de errores más amigable
          let mensaje = "No se pudo obtener tu ubicación";
          switch (error.code) {
            case error.PERMISSION_DENIED:
              mensaje = "Necesitamos tu permiso para acceder a tu ubicación. Por favor, permite el acceso en tu navegador.";
              break;
            case error.POSITION_UNAVAILABLE:
              mensaje = "No se pudo detectar tu ubicación. Verifica que tengas conexión a internet o GPS activado.";
              break;
            case error.TIMEOUT:
              mensaje = "Tardó demasiado en encontrar tu ubicación. Inténtalo de nuevo.";
              break;
          }
          reject(mensaje);
        },
        {
          enableHighAccuracy: true, // Para mayor precisión (usa GPS si está disponible)
          timeout: 5000,            // Tiempo máximo de espera: 5 segundos
          maximumAge: 0             // No usar ubicaciones guardadas en caché
        }
      );
    });
  }
}