import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Pago } from '../../servicios/pago'; 
import { CarritoService } from '../../servicios/carrito';
import { Producto } from '../../interfaces/producto'; 
import { ProductoService } from '../../servicios/producto'; 
import { CategoriaService } from '../../servicios/categoria'; 
import { RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-tienda',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './tienda.html',
  styleUrls: ['./tienda.css']
})
export class Tienda implements OnInit {
  listaProductos: Producto[] = [];
  productosFiltrados: Producto[] = []; 
  listaCategorias: any[] = []; 
  categoriaSeleccionada: number | null = null;
  productosEnCarrito: Set<number> = new Set();

  constructor(
    private pagoService: Pago,
    private carritoService: CarritoService,
    private productoService: ProductoService,
    private categoriaService: CategoriaService, 
    private cdr: ChangeDetectorRef 
  ) { }

  ngOnInit(): void {
    this.cargarDatosIniciales();
    // Escuchar cambios del carrito
    this.carritoService.getCarrito().subscribe(carrito => {
      this.productosEnCarrito = new Set(carrito.items.map(item => item.idProducto));
      this.cdr.detectChanges();
    });
  }

  cargarDatosIniciales(): void {
    forkJoin({
      categorias: this.categoriaService.getLista(),
      productos: this.productoService.getLista()
    }).subscribe({
      next: (res) => {
        this.listaCategorias = res.categorias;
        this.listaProductos = res.productos;
        
        // Timeout para evitar el error NG0100 de Angular
        setTimeout(() => {
          this.productosFiltrados = [...this.listaProductos];
          this.cdr.detectChanges();
        }, 0);
      },
      error: (err) => console.error('Error en carga inicial:', err)
    });
  }

  filtrarPorCategoria(id: any): void {
    const idFinal = (id === null || id === 'null') ? null : Number(id);
    this.categoriaSeleccionada = idFinal;

    if (idFinal === null) {
      this.productosFiltrados = [...this.listaProductos];
    } else {
      this.productosFiltrados = this.listaProductos.filter(p => {
        // 🚩 CORRECCIÓN CRÍTICA: Mapeo de IDs según tu base de datos
        const catId = (p as any).id_categoria || p.idCategoria || (p as any).categoria?.id_categoria;
        return Number(catId) === idFinal;
      });
    }
    this.cdr.detectChanges();
  }

  comprarProducto(id: any): void {
    // Buscamos el ID del producto según los nombres de tu tabla
    const idReal = id || null;
    if (!idReal) return;

    // Encontrar el producto en la lista
    const producto = this.listaProductos.find(p => p.idProducto === idReal);
    
    if (producto) {
      // Agregar el producto al carrito
      this.carritoService.agregarAlCarrito(producto);
      // No mostrar alerta, solo el ícono se actualiza automáticamente
    }
  }

  estaEnCarrito(idProducto: number | undefined): boolean {
    return idProducto != null && this.productosEnCarrito.has(idProducto);
  }
}