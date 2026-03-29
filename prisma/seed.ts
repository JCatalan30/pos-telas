import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Limpiar datos existentes
  await prisma.detalleVenta.deleteMany()
  await prisma.alerta.deleteMany()
  await prisma.venta.deleteMany()
  await prisma.cliente.deleteMany()
  await prisma.variante.deleteMany()
  await prisma.producto.deleteMany()
  await prisma.categoria.deleteMany()
  await prisma.proveedor.deleteMany()
  await prisma.usuario.deleteMany()

  // Crear usuarios
  const hashedAdmin = await bcrypt.hash('admin123', 10)
  const hashedVendedor = await bcrypt.hash('venta123', 10)
  const hashedGerente = await bcrypt.hash('gerente123', 10)
  const hashedCajero = await bcrypt.hash('cajero123', 10)

  const usuarios = await Promise.all([
    prisma.usuario.create({
      data: { nombre: 'Administrador', email: 'admin@pos.com', password: hashedAdmin, rol: 'ADMIN' },
    }),
    prisma.usuario.create({
      data: { nombre: 'Gerente Tienda', email: 'gerente@pos.com', password: hashedGerente, rol: 'GERENTE' },
    }),
    prisma.usuario.create({
      data: { nombre: 'Vendedor Principal', email: 'vendedor@pos.com', password: hashedVendedor, rol: 'VENDEDOR' },
    }),
    prisma.usuario.create({
      data: { nombre: 'Cajero', email: 'cajero@pos.com', password: hashedCajero, rol: 'CAJERO' },
    }),
  ])

  // Crear categorías
  const categorias = await Promise.all([
    prisma.categoria.create({
      data: { nombre: 'Algodón', descripcion: 'Telas de algodón naturales' },
    }),
    prisma.categoria.create({
      data: { nombre: 'Seda', descripcion: 'Telas de seda premium' },
    }),
    prisma.categoria.create({
      data: { nombre: 'Lino', descripcion: 'Telas de lino' },
    }),
    prisma.categoria.create({
      data: { nombre: 'Sintético', descripcion: 'Telas sintéticas' },
    }),
    prisma.categoria.create({
      data: { nombre: 'Terciopelo', descripcion: 'Telas de terciopelo' },
    }),
    prisma.categoria.create({
      data: { nombre: 'Encaje', descripcion: 'Encajes y blondas' },
    }),
    prisma.categoria.create({
      data: { nombre: 'Gabardina', descripcion: 'Telas gabardina' },
    }),
    prisma.categoria.create({
      data: { nombre: 'Denim', descripcion: 'Mezclilla y denim' },
    }),
  ])

  // Crear proveedores
  const proveedores = await Promise.all([
    prisma.proveedor.create({
      data: { nombre: 'Textiles del Norte', telefono: '555-0101', email: 'ventas@textilesnorte.com' },
    }),
    prisma.proveedor.create({
      data: { nombre: 'Silk Imports', telefono: '555-0102', email: 'info@silkimports.com' },
    }),
    prisma.proveedor.create({
      data: { nombre: 'Telas Premium SA', telefono: '555-0103', email: 'contacto@telaspremium.com' },
    }),
  ])

  // Crear productos
  const productos = [
    { sku: 'TEL-001', nombre: 'Algodón Estampado Floral', metros: 25.5, precioVenta: 120, precioCompra: 80, categoriaId: categorias[0].id, proveedorId: proveedores[0].id },
    { sku: 'TEL-002', nombre: 'Seda Natural Premium', metros: 15, precioVenta: 350, precioCompra: 250, categoriaId: categorias[1].id, proveedorId: proveedores[1].id },
    { sku: 'TEL-003', nombre: 'Lino Premium Azul', metros: 30, precioVenta: 280, precioCompra: 190, categoriaId: categorias[2].id, proveedorId: proveedores[2].id },
    { sku: 'TEL-004', nombre: 'Poliésters Básico', metros: 50, precioVenta: 80, precioCompra: 50, categoriaId: categorias[3].id, proveedorId: proveedores[0].id },
    { sku: 'TEL-005', nombre: 'Terciopelo Verde', metros: 20, precioVenta: 420, precioCompra: 300, categoriaId: categorias[4].id, proveedorId: proveedores[2].id },
    { sku: 'TEL-006', nombre: 'Encaje Fino Blanco', metros: 12, precioVenta: 180, precioCompra: 120, categoriaId: categorias[5].id, proveedorId: proveedores[1].id },
    { sku: 'TEL-007', nombre: 'Gabardina Negra', metros: 40, precioVenta: 150, precioCompra: 100, categoriaId: categorias[6].id, proveedorId: proveedores[2].id },
    { sku: 'TEL-008', nombre: 'Mezclilla Clásica', metros: 35, precioVenta: 130, precioCompra: 85, categoriaId: categorias[7].id, proveedorId: proveedores[0].id },
    { sku: 'TEL-009', nombre: 'Algodón Liso Blanco', metros: 45, precioVenta: 95, precioCompra: 60, categoriaId: categorias[0].id, proveedorId: proveedores[0].id },
    { sku: 'TEL-010', nombre: 'Seda Estampada', metros: 18, precioVenta: 380, precioCompra: 270, categoriaId: categorias[1].id, proveedorId: proveedores[1].id },
    { sku: 'TEL-011', nombre: 'Lino Natural', metros: 28, precioVenta: 260, precioCompra: 175, categoriaId: categorias[2].id, proveedorId: proveedores[2].id },
    { sku: 'TEL-012', nombre: 'Poliéster Opaco', metros: 55, precioVenta: 75, precioCompra: 45, categoriaId: categorias[3].id, proveedorId: proveedores[0].id },
  ]

  for (const prod of productos) {
    const producto = await prisma.producto.create({ data: prod })
    
    // Crear variantes para algunos productos
    if (['TEL-001', 'TEL-003', 'TEL-007'].includes(prod.sku)) {
      const colores = ['Rojo', 'Azul Marino', 'Negro', 'Blanco']
      for (const color of colores) {
        await prisma.variante.create({
          data: {
            productoId: producto.id,
            color,
            stock: Math.random() * 20,
            activo: true,
          },
        })
      }
    }
  }

  // Crear clientes de ejemplo
  await prisma.cliente.create({
    data: { nombre: 'María García', telefono: '555-1234', email: 'maria.garcia@email.com' },
  })
  await prisma.cliente.create({
    data: { nombre: 'Carlos López', telefono: '555-5678' },
  })

  // Crear alertas
  await prisma.alerta.create({
    data: { tipo: 'STOCK_BAJO', mensaje: 'Algodón Estampado Floral tiene menos de 10 metros' },
  })
  await prisma.alerta.create({
    data: { tipo: 'PRODUCTO_SIN_STOCK', mensaje: 'Encaje Fino Blanco agotado' },
  })

  console.log('✅ Seed completed!')
  console.log(`   - ${categorias.length} categorías`)
  console.log(`   - ${proveedores.length} proveedores`)
  console.log(`   - ${productos.length} productos`)
  console.log(`   - ${usuarios.length} usuarios`)
  console.log('')
  console.log('🔐 Credenciales:')
  console.log('   Admin:    admin@pos.com / admin123')
  console.log('   Gerente:  gerente@pos.com / gerente123')
  console.log('   Vendedor: vendedor@pos.com / venta123')
  console.log('   Cajero:   cajero@pos.com / cajero123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
