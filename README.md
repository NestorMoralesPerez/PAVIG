# PAVIG - Sistema de E-commerce y Administración

## Descripción del Proyecto

PAVIG es una aplicación web completa de e-commerce con panel de administración, desarrollada con tecnologías modernas para ofrecer una experiencia de usuario fluida tanto para clientes como para administradores.

## Arquitectura Tecnológica

### Frontend
- **Framework**: Angular (versión standalone components)
- **Lenguaje**: TypeScript
- **Estilos**: CSS personalizado con tema dorado/negro (NJ Systems)
- **Enrutamiento**: Router-based con navegación condicional

### Backend
- **Framework**: Spring Boot (Java)
- **Base de datos**: Integración con API REST
- **Endpoints principales**: `/api/productos/lista`, gestión de usuarios, pedidos, etc.

## Estructura del Proyecto

### Componentes Principales
- **Navbar**: Barra de navegación superior (oculta en login/registro)
- **Sidebar**: Panel lateral de administración (solo visible en rutas admin)
- **Páginas principales**:
  - Login/Registro/Verificación
  - Tienda en línea
  - Carrito de compras
  - Gestión de usuarios, productos, pedidos y proveedores
  - Reportes administrativos
  - Reserva de cortes

### Rutas de la Aplicación
- `/login`, `/registro`, `/verificar-codigo`: Autenticación
- `/principal`: Página principal de tienda
- `/tienda`: Catálogo de productos
- `/carrito`: Carrito de compras
- `/exito`: Confirmación de compra
- `/principal-admin`: Dashboard administrativo
- `/gestion-*`: Módulos de administración (usuarios, productos, pedidos, proveedores)
- `/reportes`: Sistema de reportes

## Características Principales

### Para Clientes
- Navegación por categorías de productos
- Carrito de compras persistente
- Sistema de reservas
- Proceso de checkout completo
- Recuperación de contraseña

### Para Administradores
- Dashboard con métricas
- Gestión completa de usuarios
- Inventario de productos
- Seguimiento de pedidos
- Administración de proveedores
- Sistema de reportes
- Panel de control con sidebar fijo

## Diseño y UX

### Tema Visual
- **Colores principales**: Negro (#1a1a1a), Dorado (#d4af37)
- **Tipografía**: Moderna con espaciado elegante
- **Layout**: Responsive con sidebar sticky en admin

### Comportamiento del Sidebar
- Solo visible en rutas administrativas (`/principal-admin`, `/gestion-*`, `/reportes`)
- Posición sticky para navegación fluida
- Efectos hover y active states con brillo dorado

## Configuración y Desarrollo

### Requisitos
- Node.js y npm para Angular
- Java JDK para Spring Boot
- Maven para gestión de dependencias backend

### Comandos de Desarrollo
```bash
# Frontend
npm install
ng serve

# Backend
mvn spring-boot:run
# o
java -jar target/pavig-backend-0.0.1-SNAPSHOT.jar
```

### Build
```bash
ng build --configuration development
```

## Estado Actual del Proyecto

### Funcionalidades Implementadas
- ✅ Autenticación completa (login/registro/verificación)
- ✅ Catálogo de productos con categorías
- ✅ Carrito de compras funcional
- ✅ Panel administrativo con sidebar
- ✅ Gestión de usuarios, productos y pedidos
- ✅ Sistema de reportes
- ✅ Integración backend Spring Boot

### Últimas Modificaciones
- Sidebar restaurado a comportamiento original (solo admin)
- Eliminado espacio gris izquierdo en páginas no-admin
- Layout responsive optimizado
- Build exitoso verificado

## Próximos Pasos
- Optimización de rendimiento
- Pruebas unitarias e integración
- Despliegue en producción
- Mejoras de UX adicionales

## Equipo de Desarrollo
Proyecto desarrollado para NJ Systems - Sistema integral de e-commerce y administración empresarial.

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
