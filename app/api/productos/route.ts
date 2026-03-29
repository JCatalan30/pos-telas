import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const search = searchParams.get('search') || ''
  const categoriaId = searchParams.get('categoriaId')

  try {
    const productos = await prisma.producto.findMany({
      where: {
        AND: [
          { metros: { gt: 0 } },
          search ? {
            OR: [
              { nombre: { contains: search, mode: 'insensitive' } },
              { sku: { contains: search, mode: 'insensitive' } },
              { categoria: { nombre: { contains: search, mode: 'insensitive' } } },
            ],
          } : {},
          categoriaId ? { categoriaId } : {},
        ],
      },
      include: {
        categoria: true,
        variantes: {
          where: { activo: true },
        },
      },
      orderBy: { nombre: 'asc' },
    })

    return NextResponse.json(productos)
  } catch (error) {
    console.error('Error fetching productos:', error)
    return NextResponse.json(
      { error: 'Error al obtener productos' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { sku, nombre, descripcion, metros, metrosMinimos, precioVenta, precioCompra, categoriaId, proveedorId } = body

    const producto = await prisma.producto.create({
      data: {
        sku,
        nombre,
        descripcion,
        metros: metros || 0,
        metrosMinimos: metrosMinimos || 5,
        precioVenta,
        precioCompra,
        categoriaId,
        proveedorId,
      },
      include: {
        categoria: true,
      },
    })

    return NextResponse.json(producto, { status: 201 })
  } catch (error) {
    console.error('Error creating producto:', error)
    return NextResponse.json(
      { error: 'Error al crear producto' },
      { status: 500 }
    )
  }
}
