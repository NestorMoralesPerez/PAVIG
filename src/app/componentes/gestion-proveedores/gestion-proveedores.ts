import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Proveedor } from '../../interfaces/proveedor';
import { ProveedorService } from '../../servicios/proveedor';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-gestion-proveedores',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gestion-proveedores.html',
  styleUrls: ['./gestion-proveedores.css'],
})
export class GestionProveedores implements OnInit {

  listaProveedores: Proveedor[] = [];
  proveedorSeleccionado: Proveedor | null = null;
  mostrarFormulario: boolean = false;
  esEdicion: boolean = false;

  constructor(
    private proveedorService: ProveedorService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarProveedores();
  }

  cargarProveedores(): void {
    this.proveedorService.getLista().subscribe({
      next: (data) => {
        this.listaProveedores = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar proveedores:', err)
    });
  }

  nuevoProveedor(): void {
    this.proveedorSeleccionado = {
      nombre: '',
      descripcion: '',
      contacto: '',
      telefono: '',
      email: '',
      direccion: ''
    };
    this.esEdicion = false;
    this.mostrarFormulario = true;
  }

  editarProveedor(proveedor: Proveedor): void {
    this.proveedorSeleccionado = { ...proveedor };
    this.esEdicion = true;
    this.mostrarFormulario = true;
  }

  guardarProveedor(): void {
    if (!this.proveedorSeleccionado) return;

    if (this.esEdicion && this.proveedorSeleccionado.idProveedor) {
      this.proveedorService.actualizar(this.proveedorSeleccionado.idProveedor, this.proveedorSeleccionado).subscribe({
        next: (res) => {
          this.cargarProveedores();
          this.cancelar();
          alert('Proveedor actualizado correctamente');
        },
        error: (err) => {
          console.error('Error al actualizar proveedor:', err);
          alert('Error al actualizar proveedor');
        }
      });
    } else {
      this.proveedorService.guardar(this.proveedorSeleccionado).subscribe({
        next: (res) => {
          this.cargarProveedores();
          this.cancelar();
          alert('Proveedor registrado correctamente');
        },
        error: (err) => {
          console.error('Error al guardar proveedor:', err);
          alert('Error al guardar proveedor');
        }
      });
    }
  }

  eliminarProveedor(id: number): void {
    if (confirm('¿Está seguro de eliminar este proveedor?')) {
      this.proveedorService.eliminar(id).subscribe({
        next: () => {
          this.cargarProveedores();
          alert('Proveedor eliminado correctamente');
        },
        error: (err) => {
          console.error('Error al eliminar proveedor:', err);
          alert('Error al eliminar proveedor');
        }
      });
    }
  }

  cancelar(): void {
    this.proveedorSeleccionado = null;
    this.mostrarFormulario = false;
    this.esEdicion = false;
  }
}