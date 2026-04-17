import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-nosotros',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './nosotros.html',
  styleUrl: './nosotros.css'
})
export class Nosotros {
  public empresaActiva: 'nj' | 'pavig' = 'pavig';

  public nombresPavig = [
    {
      nombre: 'José Alfredo Rodríguez Hernández',
      puesto: 'DIRECTOR DE PRODUCCIÓN Y CALIDAD'
    },
    {
      nombre: 'Valeria Mayanin Palmeros Luna',
      puesto: 'DIRECTORA DE LOGISTICA Y ORGANIZACIÓN'
    },
    {
      nombre: 'Paola Lisset Sánchez Mares',
      puesto: 'DIRECTORA DE MARKETING Y MERCADO'
    },
    {
      nombre: 'Jonathan Iván Ramírez Andrés',
      puesto: 'DIRECTOR GENERAL (CEO)'
    }
  ];

  seleccionarEmpresa(emp: 'nj' | 'pavig') {
    this.empresaActiva = emp;
  }
}
