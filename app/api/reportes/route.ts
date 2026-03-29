import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/reportes/ventas
 * Obtiene estadísticas y reportes de ventas.
 * Soporta filtros por fecha (inicio, fin) y período predefinido.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const periodo = searchParams.get('periodo') || 'semana' // dia, semana, mes, ano
  const fechaInicio = searchParams.get('fechaInicio')
  const fechaFin = searchParams.get('fechaFin')

  // Calcular fechas según el período
  const now = new Date()
  let inicio: Date
  let fin: Date = now

  if (fechaInicio && fechaFin) {
    inicio = new Date(fechaInicio)
    fin = new Date(fechaFin)
  } else {
    switch (periodo) {
      case 'dia':
        inicio = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        break
      case 'semana':
        inicio = new Date(now)
        inicio.setDate(inicio.getDate() - 7)
        break
      case 'mes':
        inicio = new Date(now.getFullYear(), now.getMonth(), 1)
        break
      case 'ano':
        inicio = new Date(now.getFullYear(), 0, 1)
        break
      default:
        inicio = new Date(now)
        inicio.setDate(inicio.getDate() - 7)
    }
  }

  try {
    // Ventas en el período
    const ventas = await prisma.venta.findMany({
      where: {
        createdAt: {
          gte: inicio,
          lte: fin,
        },
        estado: 'CONFIRMADA',
      },
      include: {
        cliente: true,
        detalles: {
          include: {
            producto: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    // Calcular totales
    const totalVentas = ventas.length
    const montoTotal = ventas.reduce((sum, v) => sum + v.total, 0)
    const promedioVenta = totalVentas > 0 ? montoTotal / totalVentas : 0

    // Ventas por día
    const ventasPorDia = await prisma.venta.groupBy({
      by: ['createdAt'],
      where: {
        createdAt: {
          gte: inicio,
          lte: fin,
        },
        estado: 'CONFIRMADA',
      },
      _count: true,
      _sum: {
        total: true,
      },
    })

    // Productos más vendidos
    const productosVendidos = await prisma.detalleVenta.groupBy({
      by: ['productoId'],
      where: {
        venta: {
          createdAt: {
            gte: inicio,
            lte: fin,
          },
          estado: 'CONFIRMADA',
        },
      },
      _sum: {
        cantidad: true,
        metros: true,
      },
      orderBy: {
        _sum: {
          metros: 'desc',
        },
      },
      take: 10,
    })

    // Obtener info de productos
    const productoIds = productosVendidos.map(p => p.productoId)
    const productos = await prisma.producto.findMany({
      where: { id: { in: productoIds } },
      select: { id: true, nombre: true, sku: true },
    })

    const productosMasVendidos = productosVendidos.map(p => {
      const producto = productos.find(prod => prod.id === p.productoId)
      return {
        ...producto,
        cantidad: p._sum.cantidad || 0,
        metros: p._sum.metros || 0,
      }
    })

    // Ventas por método de pago
    const ventasPorMetodo = await prisma.venta.groupBy({
      by: ['metodoPago'],
      where: {
        createdAt: {
          gte: inicio,
          lte: fin,
        },
        estado: 'CONFIRMADA',
      },
      _count: true,
      _sum: {
        total: true,
      },
    })

    return NextResponse.json({
      periodo: { inicio, fin },
      resumen: {
        totalVentas,
        montoTotal,
        promedioVenta,
      },
      ventas,
      ventasPorDia,
      productosMasVendidos,
      ventasPorMetodo,
    })
  } catch (error) {
    console.error('Error fetching reportes:', error)
    return NextResponse.json(
      { error: 'Error al obtener reportes' },
      { status: 500 }
    )
  }
}
