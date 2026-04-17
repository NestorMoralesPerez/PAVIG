import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reportes.html',
  styleUrls: ['./reportes.css']
})
export class Reportes implements OnInit {

  ventas: any[] = [];
  productos: any[] = [];
  fechaInicio: string = '';
  fechaFin: string = '';
  tipo: string = 'dia';
  gananciasTotal: number | null = null;

  private apiUrl = 'http://localhost:8080/api/reportes';

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.cargarProductosMasVendidos();
  }

  cargarVentas() {
    if (!this.fechaInicio || !this.fechaFin) return;
    this.http.get<any[]>(`${this.apiUrl}/ventas-por-fecha?fechaInicio=${this.fechaInicio}&fechaFin=${this.fechaFin}&tipo=${this.tipo}`)
      .subscribe(data => this.ventas = data);
  }

  cargarProductosMasVendidos() {
    this.http.get<any[]>(`${this.apiUrl}/productos-mas-vendidos`)
      .subscribe(data => this.productos = data);
  }

  cargarGanancias() {
    if (!this.fechaInicio || !this.fechaFin) return;
    this.http.get<number>(`${this.apiUrl}/ganancias-por-fecha?fechaInicio=${this.fechaInicio}&fechaFin=${this.fechaFin}`)
      .subscribe(data => this.gananciasTotal = data);
  }

  exportarPDF(tipo: string) {
    let url = `${this.apiUrl}/exportar-pdf?tipo=${tipo}`;
    if (tipo === 'ventas' && this.fechaInicio && this.fechaFin) {
      url += `&fechaInicio=${this.fechaInicio}&fechaFin=${this.fechaFin}`;
    }
    window.open(url, '_blank');
  }

}