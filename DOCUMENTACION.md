# POS Telas - Sistema de Punto de Venta

## Descripción General

Sistema de punto de venta para tienda de telas, desarrollado con Next.js 14, Prisma ORM y PostgreSQL, contenedorizado con Docker.

---

## Estructura del Proyecto

```
pos-telas/
├── app/                          # Rutas de la aplicación
│   ├── (pos)/                   # Grupo de rutas protegidas
│   │   ├── layout.tsx           # Layout principal con sidebar
│   │   └── page.tsx            # Página de venta (POS)
│   ├── api/                      # API routes
│   │   ├── auth/                # Autenticación
│   │   │   ├── login/route.ts
│   │   │   ├── logout/route.ts
│   │   │   └── me/route.ts
│   │   ├── categorias/
│   │   ├── clientes/
│   │   ├── productos/
│   │   ├── proveedores/
│   │   ├── reportes/
│   │   ├── usuarios/
│   │   └── ventas/
│   ├── login/page.tsx            # Página de login
│   ├── productos/page.tsx       # Inventario
│   ├── categorias/page.tsx       # Gestión de categorías
│   ├── clientes/page.tsx        # Gestión de clientes
│   ├── reportes/page.tsx        # Reportes y estadísticas
│   ├── configuracion/page.tsx   # Configuración del sistema
│   └── usuarios/page.tsx        # Gestión de usuarios
├── components/ui/               # Componentes UI (Button, Input, Dialog, etc.)
├── lib/                         # Utilidades
│   ├── auth.ts                 # Funciones de autenticación JWT
│   ├── auth-context.tsx        # Context de React para auth
│   ├── prisma.ts               # Cliente de Prisma
│   └── utils.ts                # Funciones utilitarias
├── prisma/
│   ├── schema.prisma            # Esquema de la base de datos
│   └── seed.ts                 # Datos iniciales
├── Dockerfile                  # Configuración de Docker
├── docker-compose.yml          # Orquestación de contenedores
├── docker-entrypoint.sh        # Script de inicio
└── package.json
```

---

## Modelos de Base de Datos

### Usuario
```prisma
model Usuario {
  id              String    @id @default(cuid())
  nombre          String
  email           String    @unique
  password        String
  rol             Rol       @default(VENDEDOR)
  activo         Boolean   @default(true)
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt
  ultimaConexion  DateTime?
}

enum Rol {
  ADMIN
  GERENTE
  VENDEDOR
  CAJERO
}
```

### Producto y Variantes
```prisma
model Producto {
  id             String     @id @default(cuid())
  sku            String     @unique
  nombre         String
  descripcion    String?
  metros         Float      @default(0)
  metrosMinimos  Float      @default(5)
  precioVenta    Float
  precioCompra   Float?
  activo         Boolean    @default(true)
  categoriaId    String?
  categoria      Categoria? @relation(...)
  proveedorId    String?
  proveedor      Proveedor? @relation(...)
  variantes      Variante[]
}

model Variante {
  id          String     @id @default(cuid())
  productoId  String
  color       String?
  diseno      String?
  stock       Float      @default(0)
  activo      Boolean    @default(true)
  producto    Producto   @relation(...)
}
```

### Ventas
```prisma
model Venta {
  id               String       @id @default(cuid())
  folio            String       @unique
  subtotal         Float
  descuento        Float        @default(0)
  total            Float
  metodoPago       MetodoPago
  efectivoRecibido Float?
  cambio           Float?
  estado           EstadoVenta  @default(CONFIRMADA)
  clienteId        String?
  cliente          Cliente?     @relation(...)
  detalles         DetalleVenta[]
}

model DetalleVenta {
  id             String    @id @default(cuid())
  cantidad       Float
  metros         Float
  precioUnitario Float
  descuento      Float     @default(0)
  subtotal       Float
  ventaId        String
  venta          Venta     @relation(...)
  productoId     String
  producto       Producto  @relation(...)
  varianteId     String?
  variante       Variante? @relation(...)
}

enum MetodoPago {
  EFECTIVO
  TARJETA
  TRANSFERENCIA
  MIXTO
}

enum EstadoVenta {
  PENDIENTE
  CONFIRMADA
  CANCELADA
  DEVUELTA
}
```

---

## Roles y Permisos

| Módulo | Admin | Gerente | Vendedor | Cajero |
|--------|:-----:|:-------:|:--------:|:------:|
| Ventas | ✅ | ✅ | ✅ | ✅ |
| Inventario | ✅ | ✅ | ✅ | ❌ |
| Categorías | ✅ | ✅ | ✅ | ❌ |
| Clientes | ✅ | ✅ | ✅ | ✅ |
| Reportes | ✅ | ✅ | ❌ | ❌ |
| Configuración | ✅ | ✅ | ❌ | ❌ |
| Usuarios | ✅ | ❌ | ❌ | ❌ |

---

## API Endpoints

### Autenticación
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/auth/login` | Iniciar sesión |
| POST | `/api/auth/logout` | Cerrar sesión |
| GET | `/api/auth/me` | Obtener usuario actual |

### Recursos
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/productos` | Listar productos |
| POST | `/api/productos` | Crear producto |
| GET | `/api/productos/[id]` | Obtener producto |
| PUT | `/api/productos/[id]` | Actualizar producto |
| DELETE | `/api/productos/[id]` | Eliminar producto |
| GET | `/api/categorias` | Listar categorías |
| POST | `/api/categorias` | Crear categoría |
| GET | `/api/clientes` | Listar clientes |
| POST | `/api/clientes` | Crear cliente |
| GET | `/api/ventas` | Listar ventas |
| POST | `/api/ventas` | Crear venta |
| GET | `/api/reportes` | Estadísticas de ventas |
| GET | `/api/usuarios` | Listar usuarios (Admin) |
| POST | `/api/usuarios` | Crear usuario (Admin) |

---

## Credenciales de Prueba

| Rol | Email | Contraseña |
|-----|-------|------------|
| Admin | admin@pos.com | admin123 |
| Gerente | gerente@pos.com | gerente123 |
| Vendedor | vendedor@pos.com | venta123 |
| Cajero | cajero@pos.com | cajero123 |

---

## Comandos Docker

```bash
# Iniciar contenedores
docker compose up -d

# Ver logs
docker compose logs -f app

# Reiniciar
docker compose restart

# Detener
docker compose down

# Rebuild completo
docker compose up -d --build

# Ejecutar seed
docker compose exec app npx tsx prisma/seed.ts

# Abrir Prisma Studio
docker compose exec app npx prisma studio
```

---

## Variables de Entorno (.env)

```env
# Base de datos
DATABASE_URL="postgresql://postgres:postgres@db:5432/pos_telas?schema=public"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Auth
JWT_SECRET="tu-secret-key-segura"
```

---

## Funcionalidades Implementadas

### ✅ Completado
- [x] Sistema de autenticación con JWT
- [x] Roles y permisos (Admin, Gerente, Vendedor, Cajero)
- [x] CRUD de productos con variantes (colores/diseños)
- [x] CRUD de categorías
- [x] CRUD de clientes
- [x] Registro de ventas
- [x] Reportes y estadísticas
- [x] Configuración del sistema
- [x] Gestión de usuarios
- [x] Menú dinámico según rol
- [x] Protección de rutas
- [x] Base de datos PostgreSQL con Prisma
- [x] Contenedor Docker

### 🔄 Por Implementar
- [x] Impresión de tickets
- [ ] Exportar reportes (PDF, Excel)
- [ ] Notificaciones/alertas en tiempo real
- [ ] Historial de cambios en productos
- [ ] Cierre de caja diario
- [ ] Copias de seguridad automáticas
- [ ] Integración con更多功能 (pagos móviles, etc.)
- [ ] Aplicación móvil

---

## Notas de Desarrollo

1. **Sidebar dinámico**: El menú lateral cambia según el rol del usuario
2. **Protección de rutas**: Las rutas están protegidas por el componente `ProtectedLayout`
3. **Variantes de producto**: Cada producto puede tener múltiples variantes (color/diseño)
4. **Seed**: El script de seed crea datos de ejemplo y usuarios de prueba
5. **Impresión de tickets**: Después de cada venta se puede imprimir ticket (80mm) o factura (A4). Componente en `components/ticket/ticket-venta.tsx`

---

## Contacto y Mantenimiento

- **Versión**: 1.0.0
- **Framework**: Next.js 14.1.0
- **Base de datos**: PostgreSQL 15 + Prisma 5.22.0
- **Contenedor**: Docker con node:20

---

*Documento generado el: Marzo 2026*
*Última actualización: Impresión de tickets y facturas con SweetAlert*

---

## Dependencias Agregadas

- **react-to-print** (v3.3.0): Para imprimir tickets y facturas
- **sweetalert2**: Para alertas estilizadas de éxito/error
