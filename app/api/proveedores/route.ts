import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/proveedores
 * Obtiene la lista de proveedores activos ordenados por nombre.
 */
export async function GET() {
  try {
    const proveedores = await prisma.proveedor.findMany({
      where: { activo: true },
      orderBy: { nombre: 'asc' },
    })
    return NextResponse.json(proveedores)
  } catch (error) {
    console.error('Error fetching proveedores:', error)
    return NextResponse.json(
      { error: 'Error al obtener proveedores' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/proveedores
 * Crea un nuevo proveedor.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { nombre, telefono, email, direccion } = body

    const proveedor = await prisma.proveedor.create({
      data: {
        nombre,
        telefono,
        email,
        direccion,
      },
    })

    return NextResponse.json(proveedor, { status: 201 })
  } catch (error) {
    console.error('Error creating proveedor:', error)
    return NextResponse.json(
      { error: 'Error al crear proveedor' },
      { status: 500 }
    )
  }
}
