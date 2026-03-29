import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateFolio } from '@/lib/utils'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const fecha = searchParams.get('fecha')
  const clienteId = searchParams.get('clienteId')

  try {
    const where: any = {}
    
    if (fecha) {
      const fechaInicio = new Date(fecha)
      const fechaFin = new Date(fecha)
      fechaFin.setDate(fechaFin.getDate() + 1)
      where.createdAt = {
        gte: fechaInicio,
        lt: fechaFin,
      }
    }

    if (clienteId) {
      where.clienteId = clienteId
    }

    const ventas = await prisma.venta.findMany({
      where,
      include: {
        cliente: true,
        detalles: {
          include: {
            producto: true,
            variante: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(ventas)
  } catch (error) {
    console.error('Error fetching ventas:', error)
    return NextResponse.json(
      { error: 'Error al obtener ventas' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { clienteId, metodoPago, efectivoRecibido, detalles } = body

    const subtotal = detalles.reduce((acc: number, item: any) => {
      return acc + (item.cantidad * item.precioUnitario - (item.descuento || 0))
    }, 0)

    const cambio = efectivoRecibido ? efectivoRecibido - subtotal : 0

    const venta = await prisma.venta.create({
      data: {
        folio: generateFolio(),
        clienteId: clienteId || null,
        subtotal,
        descuento: 0,
        total: subtotal,
        metodoPago,
        efectivoRecibido: efectivoRecibido || null,
        cambio: cambio > 0 ? cambio : null,
        estado: 'CONFIRMADA',
        detalles: {
          create: detalles.map((item: any) => ({
            productoId: item.productoId,
            varianteId: item.varianteId || null,
            cantidad: item.cantidad,
            metros: item.metros || item.cantidad,
            precioUnitario: item.precioUnitario,
            descuento: item.descuento || 0,
            subtotal: item.cantidad * item.precioUnitario - (item.descuento || 0),
          })),
        },
      },
      include: {
        detalles: {
          include: {
            producto: true,
            variante: true,
          },
        },
        cliente: true,
      },
    })

    for (const item of detalles) {
      await prisma.producto.update({
        where: { id: item.productoId },
        data: {
          metros: { decrement: item.metros || item.cantidad },
        },
      })

      if (item.varianteId) {
        await prisma.variante.update({
          where: { id: item.varianteId },
          data: {
            stock: { decrement: item.metros || item.cantidad },
          },
        })
      }
    }

    return NextResponse.json(venta, { status: 201 })
  } catch (error) {
    console.error('Error creating venta:', error)
    return NextResponse.json(
      { error: 'Error al crear venta' },
      { status: 500 }
    )
  }
}
