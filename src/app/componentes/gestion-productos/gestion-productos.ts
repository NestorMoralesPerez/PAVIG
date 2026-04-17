import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Producto } from '../../interfaces/producto';
import { ProductoService } from '../../servicios/producto';
import { CategoriaService } from '../../servicios/categoria';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-gestion-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gestion-productos.html',
  styleUrls: ['./gestion-productos.css'],
})
export class GestionProductos implements OnInit {
  
  listaProductos: Producto[] = [];
  listaCategorias: any[] = []; 
  mostrarModal: boolean = false;
  mostrarSuccessModal: boolean = false;
  mostrarConfirmDelete: boolean = false;
  productoAEliminar: Producto | null = null;
  deleteError: string = '';
  successMessage: string = '';
  imagePreview: string | ArrayBuffer | null = null;
  selectedFile: File | null = null;

  mostrarInputNuevaCategoria: boolean = false;
  nombreNuevaCategoria: string = '';

  nuevoProducto: Producto = {
    nombre: '',
    precio: 0,
    stock: 0,
    descripcion: '',
    imagenUrl: '',
    idCategoria: undefined 
  };

  constructor(
    private productoService: ProductoService,
    private categoriaService: CategoriaService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarProductos();
    this.cargarCategorias();
  }

  cargarProductos(): void {
    this.productoService.getLista().subscribe({
      next: (data) => {
        this.listaProductos = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar productos:', err)
    });
  }

  cargarCategorias(): void {
    this.categoriaService.getLista().subscribe({
      next: (data) => this.listaCategorias = data,
      error: (err) => console.error('Error al cargar categorías:', err)
    });
  }

  verificarNuevaCategoria(event: any): void {
    this.mostrarInputNuevaCategoria = (event.target.value === 'NUEVA');
    if (!this.mostrarInputNuevaCategoria) {
      this.nombreNuevaCategoria = '';
    }
  }

  abrirModalNuevo(): void {
    this.cerrarModal();
    this.mostrarModal = true;
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    this.imagePreview = null;
    this.selectedFile = null;
    this.mostrarInputNuevaCategoria = false;
    this.nombreNuevaCategoria = '';
    this.nuevoProducto = { 
      nombre: '', 
      precio: 0, 
      stock: 0, 
      descripcion: '', 
      imagenUrl: '', 
      idCategoria: undefined 
    };
  }

  closeSuccessModal(): void {
    this.mostrarSuccessModal = false;
    this.successMessage = '';
  }

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  async guardarProducto(): Promise<void> {
    if (!this.selectedFile && !this.nuevoProducto.idProducto) {
      alert("Por favor, selecciona una imagen para el nuevo producto.");
      return;
    }

    // Creación de categoría al vuelo
    if (this.mostrarInputNuevaCategoria && this.nombreNuevaCategoria.trim() !== '') {
      try {
        const resCat: any = await firstValueFrom(this.categoriaService.guardar({ nombre: this.nombreNuevaCategoria }));
        // Soportamos ambos formatos por si acaso, pero priorizamos el que definiste en Java
        const idGenerado = resCat.id_categoria || resCat.idCategoria;
        
        if (idGenerado) {
          this.nuevoProducto.idCategoria = idGenerado;
          await this.cargarCategorias(); 
        }
      } catch (err) {
        console.error('Error al crear categoría:', err);
        return; 
      }
    }

    if (!this.nuevoProducto.idCategoria) {
      alert("Error: Selecciona una categoría válida.");
      return;
    }

    /**
     * 🚩 ESTRUCTURA SINCRONIZADA CON JAVA
     * Usamos 'id_categoria' porque tu Categoria.java tiene @JsonProperty("id_categoria")
     */
    const productoAEnviar: any = {
      idProducto: this.nuevoProducto.idProducto || null,
      nombre: this.nuevoProducto.nombre,
      precio: this.nuevoProducto.precio,
      stock: this.nuevoProducto.stock,
      descripcion: this.nuevoProducto.descripcion,
      imagenUrl: this.selectedFile ? '' : this.nuevoProducto.imagenUrl,
      categoria: { 
        id_categoria: Number(this.nuevoProducto.idCategoria) 
      }
    };

    console.log('Enviando a NJ Systems:', productoAEnviar);

    this.productoService.guardar(productoAEnviar, this.selectedFile).subscribe({
      next: () => {
        this.successMessage = 'El producto se guardó correctamente y quedó listo en NJ Systems.';
        this.mostrarSuccessModal = true;
        this.cargarProductos(); 
        this.cerrarModal();
      },
      error: (err) => {
        console.error('Error al guardar producto:', err);
        const status = err?.status ? `Status ${err.status}` : 'Sin status';
        const backendMessage = err?.error?.message || err?.error || err?.message;
        const message = backendMessage || err?.statusText || 'Error desconocido';
        alert(`Error al guardar. ${status}: ${message}. Revisa que el servidor Java esté corriendo.`);
      }
    });
  }

  sumarStock(producto: Producto): void {
    const cantidad = prompt(`¿Unidades a agregar a "${producto.nombre}"?`, "1");
    if (cantidad && !isNaN(Number(cantidad)) && producto.idProducto) {
      const nuevoStockTotal = producto.stock + Number(cantidad);
      this.productoService.actualizarStock(producto.idProducto, nuevoStockTotal).subscribe({
        next: (res) => {
          producto.stock = res.stock;
          this.cargarProductos();
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error al actualizar stock:', err);
          alert('No se pudo actualizar el stock. Revisa el servidor o intenta de nuevo.');
        }
      });
    }
  }

  editarProducto(producto: Producto): void {
    this.nuevoProducto = { ...producto };
    if (producto.categoria) {
      const cat = producto.categoria as any;
      // Sincronizamos con el ID que viene del backend
      this.nuevoProducto.idCategoria = cat.id_categoria || cat.idCategoria;
    }
    this.imagePreview = producto.imagenUrl;
    this.mostrarModal = true;
  }

  abrirConfirmarEliminar(producto: Producto): void {
    this.productoAEliminar = producto;
    this.deleteError = '';
    this.mostrarConfirmDelete = true;
  }

  cancelarEliminar(): void {
    this.mostrarConfirmDelete = false;
    this.productoAEliminar = null;
    this.deleteError = '';
  }

  confirmarEliminar(): void {
    const id = this.productoAEliminar?.idProducto;
    if (!id) {
      this.deleteError = 'No se seleccionó ningún producto válido.';
      return;
    }

    this.productoService.eliminar(id).subscribe({
      next: () => {
        this.mostrarConfirmDelete = false;
        this.productoAEliminar = null;
        this.deleteError = '';
        this.cargarProductos();
      },
      error: (err) => {
        console.error('Error eliminando producto:', err);
        this.deleteError = 'No se pudo eliminar el producto. Intenta de nuevo.';
      }
    });
  }
}
