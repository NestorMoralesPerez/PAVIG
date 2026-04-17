import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ReservaService } from '../../servicios/reserva';
import { Reserva } from '../../interfaces/reserva';

@Component({
  selector: 'app-reserva-corte',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './reserva-corte.html',
  styleUrls: ['./reserva-corte.css']
})
export class ReservaCorte {
  nombre: string = '';
  telefono: string = '';
  email: string = '';
  fecha: string = '';
  hora: string = '10:00';
  servicio: string = 'Corte de pelo a medida';
  comentarios: string = '';
  reservaExitosa: boolean = false;
  procesandoReserva: boolean = false;
  mensajeExito: string = '';

  serviciosDisponibles = [
    'Corte de pelo a medida',
    'Barba y contorno',
    'Corte + diseño premium'
  ];

  constructor(private reservaService: ReservaService) {}

  reservar(): void {
    if (!this.nombre || !this.telefono || !this.fecha || !this.hora) {
      alert('Por favor completa los campos obligatorios.');
      return;
    }

    const reserva: Reserva = {
      nombre: this.nombre,
      telefono: this.telefono,
      email: this.email,
      fecha: this.fecha,
      hora: this.hora,
      servicio: this.servicio,
      comentarios: this.comentarios
    };

    this.procesandoReserva = true;
    this.reservaService.crearReserva(reserva).subscribe({
      next: (respuesta) => {
        this.reservaExitosa = true;
        this.mensajeExito = `Reserva guardada correctamente. Tu número de reserva es ${respuesta.id || 'N/A'}`;
        this.procesandoReserva = false;
      },
      error: (error) => {
        console.error('Error guardando reserva:', error);
        alert('No se pudo guardar la reserva. Intenta más tarde.');
        this.procesandoReserva = false;
      }
    });
  }

  limpiar(): void {
    this.nombre = '';
    this.telefono = '';
    this.email = '';
    this.fecha = '';
    this.hora = '10:00';
    this.servicio = this.serviciosDisponibles[0];
    this.comentarios = '';
    this.reservaExitosa = false;
    this.mensajeExito = '';
  }
}