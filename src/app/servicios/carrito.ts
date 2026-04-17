import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ItemCarrito, Carrito } from '../interfaces/carrito';

@Injectable({
  providedIn: 'root'
})
export class CarritoService {
  private carrito$ = new BehaviorSubject<Carrito>({ items: [], total: 0 });
  private cantidadItems$ = new BehaviorSubject<number>(0);

  constructor() {
    this.cargarCarrioDelLocal();
  }

  // Obtener el carrito completo
  getCarrito(): Observable<Carrito> {
    return this.carrito$.asObservable();
  }

  // Obtener la cantidad de items
  getCantidadItems(): Observable<number> {
    return this.cantidadItems$.asObservable();
  }

  // Agregar producto al carrito
  agregarAlCarrito(producto: any): void {
    const carrito = this.carrito$.value;
    const itemExistente = carrito.items.find(item => item.idProducto === producto.idProducto);

    if (itemExistente) {
      // Si ya existe, incrementar cantidad
      itemExistente.cantidad++;
    } else {
      // Si no existe, agregar nuevo item
      const nuevoItem: ItemCarrito = {
        idProducto: producto.idProducto,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad: 1,
        imagenUrl: producto.imagenUrl,
        descripcion: producto.descripcion,
        stripePriceId: producto.stripePriceId
      };
      carrito.items.push(nuevoItem);
    }

    this.actualizarCarrito(carrito);
  }

  // Remover producto del carrito
  removerDelCarrito(idProducto: number): void {
    const carrito = this.carrito$.value;
    carrito.items = carrito.items.filter(item => item.idProducto !== idProducto);
    this.actualizarCarrito(carrito);
  }

  // Actualizar cantidad de un item
  actualizarCantidad(idProducto: number, cantidad: number): void {
    const carrito = this.carrito$.value;
    const item = carrito.items.find(i => i.idProducto === idProducto);
    
    if (item) {
      if (cantidad <= 0) {
        this.removerDelCarrito(idProducto);
      } else {
        item.cantidad = cantidad;
        this.actualizarCarrito(carrito);
      }
    }
  }

  // Vaciar carrito
  vaciarCarrito(): void {
    this.carrito$.next({ items: [], total: 0 });
    this.cantidadItems$.next(0);
    localStorage.removeItem('carrito');
  }

  // Actualizar carrito (calcular total, guardar en localStorage)
  private actualizarCarrito(carrito: Carrito): void {
    carrito.total = carrito.items.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    
    const totalItems = carrito.items.reduce((sum, item) => sum + item.cantidad, 0);
    
    this.carrito$.next(carrito);
    this.cantidadItems$.next(totalItems);
    
    // Guardar en localStorage
    localStorage.setItem('carrito', JSON.stringify(carrito));
  }

  // Cargar carrito del localStorage
  private cargarCarrioDelLocal(): void {
    const carritoLocal = localStorage.getItem('carrito');
    if (carritoLocal) {
      try {
        const carrito = JSON.parse(carritoLocal);
        this.carrito$.next(carrito);
        const totalItems = carrito.items.reduce((sum: number, item: ItemCarrito) => sum + item.cantidad, 0);
        this.cantidadItems$.next(totalItems);
      } catch (e) {
        console.error('Error al cargar carrito del localStorage:', e);
        this.vaciarCarrito();
      }
    }
  }

  // Obtener items para pagar (para enviar al backend)
  getItemsParaPagar(): { idProducto: number; cantidad: number }[] {
    return this.carrito$.value.items.map(item => ({
      idProducto: item.idProducto,
      cantidad: item.cantidad
    }));
  }
}
