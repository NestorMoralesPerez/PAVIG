import { Component, OnInit } from '@angular/core'; // Importa OnInit
import { Geolocalizacion } from '../../servicios/geolocalizacion';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CommonModule } from '@angular/common'; // Importante para standalone

@Component({
  selector: 'app-mapa',
  standalone: true, // Asegúrate de que sea standalone
  imports: [CommonModule], // Añade CommonModule para que @if funcione
  templateUrl: './mapa.html',
  styleUrl: './mapa.css',
})
export class Mapa implements OnInit {

  ubicacion: any = null;
  error: string = "";
  urlMapa: SafeResourceUrl | null = null;

  constructor(
    private geoService: Geolocalizacion,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.obtenerUbicacion();
  }

  obtenerUbicacion() {
    this.geoService.obtenerUbicacion()
      .then(data => {
        this.ubicacion = data;
        
        // CORRECCIÓN DE LA URL:
        // Usamos la URL oficial de Google Maps Embed
        const url = `https://maps.google.com/maps?q=${data.latitud},${data.longitud}&z=15&output=embed`;
        
        this.urlMapa = this.sanitizer.bypassSecurityTrustResourceUrl(url);
      })
      .catch(err => {
        this.error = err;
      });
  }
}